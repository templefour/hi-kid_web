// Bridge to the Mac app (Tauri). In a normal browser none of this runs.

/** True inside the desktop app built from src-tauri/. */
export function isDesktopApp(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

/** Call a Rust command in src-tauri/src/main.rs. */
export async function desktopInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core')
  return invoke<T>(cmd, args)
}
