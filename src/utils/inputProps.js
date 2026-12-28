/**
 * Aggressive autofill / password-manager suppression attributes for mobile
 * browsers (including Chrome Android, which often ignores autoComplete="off").
 */
export const NO_AUTOFILL_PROPS = {
  autoComplete: 'one-time-code',
  'aria-autocomplete': 'none',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
  'data-lpignore': 'true',
  'data-1p-ignore': 'true',
  'data-bwignore': 'true',
  'data-form-type': 'other',
};

/**
 * Weight input props using inputMode="tel" so mobile numpads expose "-" for
 * entering weight ranges (e.g. "15-20").
 */
export const WEIGHT_INPUT_PROPS = {
  type: 'search',
  inputMode: 'tel',
  ...NO_AUTOFILL_PROPS,
};

/**
 * Allows only digits, decimal separators (.,), and range hyphen (-).
 */
export function sanitizeWeightInput(value) {
  return String(value ?? '').replace(/[^0-9.,-]/g, '');
}
