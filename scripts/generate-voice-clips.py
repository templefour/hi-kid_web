"""Pre-record HiKid's fixed lines with a natural voice (Qwen3-TTS via mlx-audio).

Apple Silicon only. One-time setup (in mainland China add the mirrors shown):
  python3 -m venv ~/hikid-voice/.venv && source ~/hikid-voice/.venv/bin/activate
  pip install -U mlx-audio lameenc -i https://pypi.tuna.tsinghua.edu.cn/simple

Generate (only missing clips are made; add --force to redo all). Clips are saved
as small mono mp3 files; any older .wav clips in the folder are converted first:
  HF_HUB_DISABLE_XET=1 HF_ENDPOINT=https://hf-mirror.com \\
    python scripts/generate-voice-clips.py

How it works: VoiceDesign creates one reference clip from a text description of
the voice; the Base model then clones that reference for every line, so all
clips sound like the same character. Lines come from src/assets/voice/lines.json
(regenerate it with `npm run voice:lines`). The app itself runs no model: lines
without a clip are read by the device's built-in voice until you record them.
"""
import argparse
import gc
import json
import os
import time
import wave

import lameenc
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESIGN_MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"
CLONE_MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"

VOICES = {
    # Candidate "A" picked by the user on 2026-12-12.
    "qwen-a": "七八岁的可爱小女孩，声音甜美清脆，活泼开心，语速稍慢，适合给小朋友讲课",
}
REF_TEXT = "你好呀，小朋友！我们一起来认识小动物吧！跟我读："
SEED = 42
LEAD_S, TAIL_S = 0.25, 0.3


def to_array(results):
    audio = np.concatenate([np.array(r.audio, dtype=np.float32) for r in results])
    sr = getattr(results[0], "sample_rate", None) or 24000
    return audio, int(sr)


def write_wav(path, audio, sr):
    pcm = (np.clip(audio, -1.0, 1.0) * 32767).astype("<i2").tobytes()
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm)


MP3_KBPS = 64


def write_mp3(path, audio, sr):
    enc = lameenc.Encoder()
    enc.set_bit_rate(MP3_KBPS)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    enc.silence()
    pcm = (np.clip(audio, -1.0, 1.0) * 32767).astype("<i2").tobytes()
    data = bytes(enc.encode(pcm)) + bytes(enc.flush())
    with open(path, "wb") as f:
        f.write(data)


def convert_old_wavs(out):
    """Turn clips recorded as .wav by older versions into .mp3 (the reference stays)."""
    for name in sorted(os.listdir(out)):
        if not name.endswith(".wav") or name.startswith("_"):
            continue
        src = os.path.join(out, name)
        with wave.open(src, "rb") as w:
            sr = w.getframerate()
            audio = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32767
        write_mp3(src[:-4] + ".mp3", audio, sr)
        os.remove(src)
        print("converted", name)


def tidy(audio, sr):
    """Trim silence at both ends, normalize, then add fixed padding."""
    thresh = 0.02 * (np.max(np.abs(audio)) or 1.0)
    idx = np.where(np.abs(audio) > thresh)[0]
    if len(idx):
        start = max(0, idx[0] - int(0.03 * sr))
        end = min(len(audio), idx[-1] + int(0.12 * sr))
        audio = audio[start:end]
    peak = np.max(np.abs(audio)) or 1.0
    audio = audio * (0.9 / peak)
    return np.concatenate(
        [np.zeros(int(LEAD_S * sr), np.float32), audio, np.zeros(int(TAIL_S * sr), np.float32)]
    )


def speakable(lang, text):
    """Single words read better as a short sentence: 'cat' -> 'Cat.', '猫' -> '猫。'."""
    if lang == "en":
        t = text[:1].upper() + text[1:]
        return t if t[-1] in ".!?" else t + "."
    return text if text[-1] in "。！？!?." else text + "。"


def free(model):
    import mlx.core as mx
    del model
    gc.collect()
    try:
        mx.clear_cache()
    except AttributeError:
        mx.metal.clear_cache()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="qwen-a", choices=sorted(VOICES))
    ap.add_argument("--force", action="store_true", help="re-record existing clips")
    ap.add_argument("--mode", default="clone", choices=["clone", "design"],
                    help="clone: one designed reference + Base cloning (consistent); "
                         "design: VoiceDesign for every line (fallback)")
    args = ap.parse_args()

    out = os.path.join(ROOT, "src", "assets", "voice", args.voice)
    os.makedirs(out, exist_ok=True)
    convert_old_wavs(out)
    with open(os.path.join(ROOT, "src", "assets", "voice", "lines.json"), encoding="utf-8") as f:
        lines = json.load(f)
    todo = [l for l in lines if args.force or not os.path.exists(os.path.join(out, l["key"] + ".mp3"))]
    print(f"{len(lines)} lines, {len(todo)} to record -> {out}")
    if not todo:
        return

    # Loaded only when there is something to record, so converting needs no model.
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    instruct = VOICES[args.voice]
    ref_path = os.path.join(out, "_reference.wav")

    if args.mode == "design" or not os.path.exists(ref_path) or args.force:
        print("loading", DESIGN_MODEL)
        design = load_model(DESIGN_MODEL)
        if not os.path.exists(ref_path) or args.force:
            mx.random.seed(SEED)
            audio, sr = to_array(list(design.generate_voice_design(
                text=REF_TEXT, language="Chinese", instruct=instruct)))
            write_wav(ref_path, tidy(audio, sr), sr)
            print("reference ->", ref_path)
        if args.mode == "design":
            for i, l in enumerate(todo, 1):
                t0 = time.time()
                mx.random.seed(SEED)
                audio, sr = to_array(list(design.generate_voice_design(
                    text=speakable(l["lang"], l["text"]),
                    language="Chinese" if l["lang"] == "zh" else "English",
                    instruct=instruct)))
                write_mp3(os.path.join(out, l["key"] + ".mp3"), tidy(audio, sr), sr)
                print(f"[{i}/{len(todo)}] {l['lang']} {l['text']} ({time.time() - t0:.1f}s)")
            return
        free(design)

    print("loading", CLONE_MODEL)
    clone = load_model(CLONE_MODEL)
    for i, l in enumerate(todo, 1):
        t0 = time.time()
        mx.random.seed(SEED)
        audio, sr = to_array(list(clone.generate(
            text=speakable(l["lang"], l["text"]), ref_audio=ref_path, ref_text=REF_TEXT)))
        write_mp3(os.path.join(out, l["key"] + ".mp3"), tidy(audio, sr), sr)
        print(f"[{i}/{len(todo)}] {l['lang']} {l['text']} ({time.time() - t0:.1f}s)")
    print("done")


if __name__ == "__main__":
    main()
