import { ONES } from './numbers.js';
import type { WordCase } from './types.js';

export interface ParsedAmount {
  isNegative: boolean;
  integerStr: string;
  rawDecimalStr: string;
  paise: number;
}

/**
 * Adds 1 to an arbitrarily large non-negative integer string.
 */
export function addOneToString(numStr: string): string {
  let carry = 1;
  const digits = numStr.split('').map(Number);
  for (let i = digits.length - 1; i >= 0; i--) {
    const sum = (digits[i] ?? 0) + carry;
    digits[i] = sum % 10;
    carry = Math.floor(sum / 10);
    if (carry === 0) break;
  }
  if (carry > 0) {
    digits.unshift(carry);
  }
  return digits.join('');
}

/**
 * Converts decimal digits into words (e.g. "50" -> "Point Five Zero").
 */
export function toDecimalWords(decStr: string): string {
  if (!decStr) return '';
  const words = decStr
    .split('')
    .map((d) => ONES[Number(d)] ?? '')
    .join(' ');
  return `Point ${words}`;
}

/**
 * Joins words with single spaces and skips empty ones, such as an empty `negativePrefix`.
 */
export function joinWords(...words: string[]): string {
  return words.filter(Boolean).join(' ');
}

/**
 * Applies letter casing according to the specified WordCase.
 */
export function applyCase(text: string, wordCase: WordCase): string {
  switch (wordCase) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'sentence':
      if (text.length === 0) return text;
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    case 'title':
    default:
      return text;
  }
}

/**
 * Writes a non-negative number in plain digits. JavaScript uses an exponent for numbers
 * from 1e21 up and below 0.000001, such as "1.5e+21" and "1e-7".
 */
function toPlainDigits(value: number): string {
  const [mantissa = '', exponent] = String(value).split('e');
  if (exponent === undefined) return mantissa;

  const [whole = '', fraction = ''] = mantissa.split('.');
  const digits = whole + fraction;
  const point = whole.length + Number(exponent);
  if (point <= 0) return `0.${'0'.repeat(-point)}${digits}`;
  return `${digits.slice(0, point).padEnd(point, '0')}.${digits.slice(point)}`;
}

/**
 * Validates a number or string amount and splits it into sign, whole part and decimals, without rounding.
 */
export function splitAmount(amount: number | string): {
  isNegative: boolean;
  intPart: string;
  decPart: string;
} {
  if (amount === null || amount === undefined) {
    throw new TypeError('Amount must be a number or string');
  }

  let str: string;
  let isNegative = false;

  if (typeof amount === 'number') {
    if (Number.isNaN(amount)) {
      throw new RangeError('Amount cannot be NaN');
    }
    if (!Number.isFinite(amount)) {
      throw new RangeError('Amount must be finite');
    }
    if (amount < 0) {
      isNegative = true;
      str = toPlainDigits(Math.abs(amount));
    } else {
      str = toPlainDigits(amount);
    }
  } else if (typeof amount === 'string') {
    str = amount.trim();
    if (str === '') {
      throw new TypeError('Amount cannot be empty');
    }
    // A comma after the decimal point is not Indian or Western grouping: "1.234,56" would be read as 1.23
    const point = str.indexOf('.');
    if (point >= 0 && /,\d/.test(str.slice(point))) {
      throw new TypeError(`Invalid number format: "${amount}"`);
    }
    // Remove formatting commas
    str = str.replace(/,/g, '');

    // Validate number format (e.g. "123", "123.45", ".45", "-123.45", "+123")
    const match = /^([+-])?(?:\d+(?:\.\d*)?|\.\d+)$/.exec(str);
    if (!match) {
      throw new TypeError(`Invalid number format: "${amount}"`);
    }

    if (match[1] === '-') {
      isNegative = true;
    }
    // Remove leading sign
    str = str.replace(/^[+-]/, '');
  } else {
    throw new TypeError('Amount must be a number or string');
  }

  // Split integer and decimal parts
  const parts = str.split('.');
  const intPart = (parts[0] || '0').replace(/^0+/, '') || '0';
  const decPart = parts[1] || '';

  return { isNegative, intPart, decPart };
}

/**
 * Validates and parses a number or string amount into normalized integer and paise components.
 */
export function cleanAndParseAmount(amount: number | string): ParsedAmount {
  const split = splitAmount(amount);
  const { decPart } = split;
  let { isNegative, intPart } = split;

  // Calculate paise (0 - 99) with standard 2-decimal rounding
  let paise = 0;
  if (decPart.length === 1) {
    paise = parseInt(decPart + '0', 10);
  } else if (decPart.length === 2) {
    paise = parseInt(decPart, 10);
  } else if (decPart.length > 2) {
    const base2 = parseInt(decPart.slice(0, 2), 10);
    const thirdDigit = parseInt(decPart[2]!, 10);
    const rounded = thirdDigit >= 5 ? base2 + 1 : base2;
    if (rounded === 100) {
      paise = 0;
      intPart = addOneToString(intPart);
    } else {
      paise = rounded;
    }
  }

  // If both integer and paise are 0, amount is zero (not negative)
  if (intPart === '0' && paise === 0) {
    isNegative = false;
  }

  return {
    isNegative,
    integerStr: intPart,
    rawDecimalStr: decPart,
    paise,
  };
}
