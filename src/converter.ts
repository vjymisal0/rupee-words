import { convertUpTo99, convertUpTo999, INDIAN_SCALES } from './numbers.js';
import type { IndianWordsOptions, RupeeWordsOptions, ScaleFormat } from './types.js';
import {
  applyCase,
  cleanAndParseAmount,
  joinWords,
  splitAmount,
  toDecimalWords,
} from './utils.js';

/**
 * Converts an arbitrary non-negative integer string into Indian numbering words.
 *
 * @param intStr - Non-negative integer string (without sign or decimals).
 * @param scale - 'indian' (Arab, Kharab, Shankh) or 'crore' (repeated Crores).
 */
export function integerStringToWords(intStr: string, scale: ScaleFormat = 'indian'): string {
  let s = intStr.replace(/^0+/, '');
  if (!s || s === '0') {
    return 'Zero';
  }

  // Words are collected from the last digits to the first, then reversed
  const parts: string[] = [];
  const takeDigits = (count: number): number => {
    const chunk = parseInt(s.slice(-count), 10);
    s = s.slice(0, -count);
    return chunk;
  };

  // Scales that take 2 digits each. Anything above them repeats the top scale word:
  // "One Lakh Crore", or "One Hundred Maha Shankh"
  const top = scale === 'crore' ? INDIAN_SCALES.indexOf('Crore') : INDIAN_SCALES.length - 1;

  while (s.length > 0) {
    // Hundreds (last 3 digits, 0-999)
    const hundreds = takeDigits(3);
    if (hundreds > 0) {
      parts.push(convertUpTo999(hundreds));
    }
    for (let scaleIdx = 1; scaleIdx < top && s.length > 0; scaleIdx++) {
      const chunk = takeDigits(2);
      if (chunk > 0) {
        parts.push(`${convertUpTo99(chunk)} ${INDIAN_SCALES[scaleIdx]}`);
      }
    }
    // The digits that are left count the top scale, so they go through the loop again
    if (s.length > 0) {
      parts.push(INDIAN_SCALES[top]!);
    }
  }

  return parts.reverse().join(' ');
}

/**
 * Converts a numeric or string monetary amount into words formatted for the Indian Rupee system.
 *
 * @example
 * ```ts
 * toRupeeWords(150245.50);
 * // => "Rupees One Lakh Fifty Thousand Two Hundred Forty-Five and Fifty Paise Only"
 *
 * toRupeeWords('.05');
 * // => "Five Paise Only"
 *
 * toRupeeWords(150000, { numberOnly: true });
 * // => "One Lakh Fifty Thousand"
 * ```
 */
export function toRupeeWords(amount: number | string, options?: RupeeWordsOptions): string {
  const {
    case: wordCase = 'title',
    showCurrency = true,
    showOnly = true,
    numberOnly = false,
    currencySingular = 'Rupee',
    currencyPlural = 'Rupees',
    fractionalSingular = 'Paisa',
    fractionalPlural = 'Paise',
    decimalConnector = 'and',
    negativePrefix = 'Minus',
    useSingular = false,
    scale = 'indian',
  } = options ?? {};

  // Pure number mode (numberOnly = true). Every decimal is said, so nothing is rounded
  if (numberOnly) {
    const { isNegative, intPart, decPart } = splitAmount(amount);
    const isZero = intPart === '0' && !/[1-9]/.test(decPart);
    const intWords = intPart === '0' && decPart ? '' : integerStringToWords(intPart, scale);
    const sign = isNegative && !isZero ? negativePrefix : '';

    return applyCase(joinWords(sign, intWords, toDecimalWords(decPart)), wordCase);
  }

  const parsed = cleanAndParseAmount(amount);
  const sign = parsed.isNegative ? negativePrefix : '';
  const only = showOnly ? 'Only' : '';

  // Currency mode (financial invoicing / cheques)
  // Handle Zero amount
  if (parsed.integerStr === '0' && parsed.paise === 0) {
    return applyCase(joinWords('Zero', showCurrency ? currencyPlural : '', only), wordCase);
  }

  const paiseUnit = parsed.paise === 1 ? fractionalSingular : fractionalPlural;
  const paiseText = parsed.paise > 0 ? joinWords(convertUpTo99(parsed.paise), paiseUnit) : '';

  // Handle Paise only (< 1 Rupee)
  if (parsed.integerStr === '0') {
    return applyCase(joinWords(sign, paiseText, only), wordCase);
  }

  // Amounts with Rupees (>= 1 Rupee)
  const rupeeWords = integerStringToWords(parsed.integerStr, scale);
  const rupeeUnit = useSingular && parsed.integerStr === '1' ? currencySingular : currencyPlural;
  const connector = paiseText ? decimalConnector : '';

  return applyCase(
    joinWords(sign, showCurrency ? rupeeUnit : '', rupeeWords, connector, paiseText, only),
    wordCase
  );
}

/**
 * Converts a number or numeric string into Indian words without currency names or "Only".
 *
 * @example
 * ```ts
 * toIndianWords(150000);
 * // => "One Lakh Fifty Thousand"
 *
 * toIndianWords(12345678);
 * // => "One Crore Twenty-Three Lakh Forty-Five Thousand Six Hundred Seventy-Eight"
 * ```
 */
export function toIndianWords(amount: number | string, options?: IndianWordsOptions): string {
  return toRupeeWords(amount, {
    ...options,
    numberOnly: true,
  });
}

/**
 * Alias for `toRupeeWords`.
 */
export const rupeeWords = toRupeeWords;
