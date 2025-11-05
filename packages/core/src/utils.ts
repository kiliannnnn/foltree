/**
 * Generates a short pseudo-random identifier string.
 *
 * The identifier is produced by converting Math.random() to a base-36 string
 * and extracting 9 characters after the leading "0." prefix, yielding a string
 * of 9 characters from the set [0-9a-z].
 *
 * Note: This method is not cryptographically secure and can produce collisions
 * in high-throughput or long-lived systems. For globally unique or
 * security-sensitive identifiers, prefer crypto.randomUUID() or a UUID library.
 *
 * @returns A 9-character pseudo-random identifier (characters 0-9 and a-z).
 *
 * @example
 * const id = generateId(); // e.g. "4f8k1z9qv"
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export declare const __TAURI_APP__: boolean;
/**
 * Determine whether the current runtime appears to be a Tauri environment.
 *
 * Performs safe feature-detection by checking for Tauri-specific globals:
 * - `window.__TAURI__` when a `window` object is available (renderer/web context)
 * - `__TAURI_APP__` as an alternative/global indicator
 *
 * The function uses `typeof` guards to avoid ReferenceErrors in non-browser
 * or server-side environments (e.g. SSR or Node).
 *
 * @returns `true` if a Tauri indicator global is present; otherwise `false`.
 *
 * @remarks This only detects the presence of Tauri-related globals and does not
 * assert that all Tauri APIs are fully initialized or available. For robust
 * feature detection, check for the specific API or object you intend to use.
 *
 * @example
 * // Use only when running inside a Tauri renderer
 * if (isTauri()) {
 *   // invoke Tauri-specific logic
 * }
 */
export function isTauri(): boolean {
  return (typeof window !== 'undefined' && '__TAURI__' in window) || (typeof __TAURI_APP__ !== 'undefined' && __TAURI_APP__);
}

/**
 * Invoke a Tauri command from the renderer process and return its result.
 *
 * This function prefers any runtime-injected global invoke function to avoid
 * bundling the `@tauri-apps/api` package into the renderer. It checks, in order:
 * 1. `window.__TAURI__` with an `invoke` method,
 * 2. `window.__TAURI_INVOKE`,
 * and falls back to a dynamic import of `@tauri-apps/api/core` if neither is present.
 *
 * @typeParam T - The expected result type returned by the Tauri command.
 * @param cmd - The name of the Tauri command to invoke.
 * @param args - Optional arguments to pass to the command (shape depends on your Rust side API).
 * @returns A promise that resolves with the command result typed as `T`.
 *
 * @remarks
 * - Designed to be called from a renderer/web context inside a Tauri application.
 * - The initial global checks are wrapped in a try/catch and any errors there are ignored
 *   so the function can fall back to the dynamic import approach.
 * - If the dynamic import or the final `invoke` call fails (e.g. the `@tauri-apps/api`
 *   package is not available or the command errors), the returned promise will reject.
 * - Avoid using this from server-side/SSR contexts where `window` is not defined.
 *
 * @throws Will reject if the underlying `invoke` implementation (global or imported)
 *         throws or if the dynamic import cannot be resolved.
 *
 * @example
 * const result = await tauriInvoke<number>('my_command', { id: 42 });
 */
export async function tauriInvoke<T>(cmd: string, args?: any): Promise<T> {
  try {
    const g = (window as any).__TAURI__;
    if (g && typeof g.invoke === "function") {
      return g.invoke(cmd, args) as Promise<T>;
    }
    if (typeof (window as any).__TAURI_INVOKE === 'function') {
      return (window as any).__TAURI_INVOKE(cmd, args) as Promise<T>;
    }
  } catch (e) {
    // ignore
  }

  const tauri = await import("@tauri-apps/api/core");
  return tauri.invoke<T>(cmd, args);
}