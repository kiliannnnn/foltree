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
    // ignore and fall through to return false
  }

  const tauri = await import("@tauri-apps/api/core");
  return tauri.invoke<T>(cmd, args);
}


/**
 * Detects whether the current runtime environment likely supports touch input.
 *
 * The detection is performed using several progressive checks:
 * 1. If available, navigator.maxTouchPoints or navigator.msMaxTouchPoints (> 0) — reliable on many modern browsers.
 * 2. Presence of the 'ontouchstart' property on the global window object — legacy check used by some browsers.
 * 3. A CSS media query check for a coarse pointer via window.matchMedia('(pointer: coarse)') — helpful for touch-first devices.
 *
 * All checks are guarded by runtime-type checks (e.g., typeof navigator !== 'undefined') and wrapped in a try/catch to be safe in
 * environments where these globals are absent (such as Node.js during server-side rendering). If an exception occurs or none of the
 * checks indicate touch support, the function returns false.
 *
 * Remarks:
 * - This function returns a best-effort heuristic. It can yield false positives (e.g., hybrid laptops with touch support disabled)
 *   or false negatives (e.g., devices that expose touch APIs differently). Use it as a convenience check rather than a guarantee.
 * - Safe to call in SSR contexts; it will simply return false when window/navigator are not available.
 *
 * @returns true if touch input is likely supported on the current device/environment; otherwise false.
 *
 * @example
 * // Feature-guard interactive behavior for touch devices
 * if (isTouchDevice()) {
 *   enableTouchInteractions();
 * } else {
 *   enablePointerInteractions();
 * }
 *
 * @public
 */
export function isTouchDevice(): boolean {
  try {
    if (typeof navigator !== 'undefined') {
      const nav = navigator as any;
      if (typeof nav.maxTouchPoints === 'number' && nav.maxTouchPoints > 0) return true;
      if (typeof nav.msMaxTouchPoints === 'number' && nav.msMaxTouchPoints > 0) return true;
    }

    if (typeof window !== 'undefined') {
      if ('ontouchstart' in window) return true;
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    }
  } catch (e) {
    // ignore and fall through to return false
  }

  return false;
}


/**
 * Validates whether a given string is a well-formed URL.
 * 
 * @param url - The string to validate as a URL. If `null`/`undefined`, returns `false`.
 * @returns `true` if the input is a valid URL, otherwise `false`.
 */
export function isValidUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Determines whether a string consists exclusively of one or more ASCII digits (0–9).
 *
 * @param input - The string to test.
 * @returns True if the input contains only digits and at least one digit; otherwise false.
 *
 * @example
 * ```ts
 * isInteger("123") // true
 * isInteger("0")   // true
 * isInteger("")    // false
 * isInteger("-1")  // false
 * isInteger("1.0") // false
 * isInteger(null)   // false
 * isInteger()       // false
 * ```
 *
 * @remarks
 * This uses a regular expression that matches only ASCII digits (/\d/ ≡ [0-9]). It does not
 * accept signs, decimal separators, whitespace, or Unicode numeral characters.
 */
export function isInteger(input?: string | null): boolean {
  if (typeof input !== 'string' || input.length === 0) return false;
  return /^\d+$/.test(input);
}

/**
 * Resolve an icon name base to either outline or fill variant depending on active state.
 * Example: resolveIconName('home_outline', true) -> 'home_fill'
 */
export function resolveIconName(name: string, active: boolean) {
  const base = name.replace(/_(outline|fill)$/i, '');
  return `${base}_${active ? 'fill' : 'outline'}`;
}
