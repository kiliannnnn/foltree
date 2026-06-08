/**
 * Checks whether a given string is a valid URL.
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