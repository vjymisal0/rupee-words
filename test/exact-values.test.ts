import { describe, expect, it } from 'vitest';
import { integerStringToWords, toIndianWords, toRupeeWords } from '../src/index.js';

describe('numbers that JavaScript writes with an exponent', () => {
  it('reads very small numbers as their real value', () => {
    expect(toRupeeWords(1e-7)).toBe('Zero Rupees Only');
    expect(toRupeeWords(1.5e-7)).toBe('Zero Rupees Only');
    // What is left after 0.3 - 0.2 - 0.1 in floating point.
    expect(toRupeeWords(0.3 - 0.2 - 0.1)).toBe('Zero Rupees Only');
    expect(toIndianWords(1.5e-7)).toBe('Point Zero Zero Zero Zero Zero Zero One Five');
  });

  it('reads very large numbers as their real value', () => {
    expect(toRupeeWords(1e21)).toBe(toRupeeWords('1' + '0'.repeat(21)));
    expect(toRupeeWords(1.5e21)).toBe('Rupees One Hundred Fifty Maha Shankh Only');
    expect(toRupeeWords(-1.25e22)).toBe('Minus Rupees One Thousand Two Hundred Fifty Maha Shankh Only');
    expect(toIndianWords(1e21, { scale: 'crore' })).toBe('One Crore Crore Crore');
  });

  it('still refuses exponents in strings', () => {
    expect(() => toRupeeWords('1e21')).toThrow(TypeError);
  });
});

describe('number-only mode says the number as it is', () => {
  it('does not round the whole part when it also says every decimal', () => {
    expect(toIndianWords(1.999)).toBe('One Point Nine Nine Nine');
    expect(toIndianWords('99.995')).toBe('Ninety-Nine Point Nine Nine Five');
    expect(toIndianWords('0.999')).toBe('Point Nine Nine Nine');
    expect(toRupeeWords(99.999)).toBe('Rupees One Hundred Only');
  });

  it('keeps the minus sign of a small negative number', () => {
    expect(toIndianWords(-0.001)).toBe('Minus Point Zero Zero One');
    expect(toIndianWords('-0.00')).toBe('Point Zero Zero');
    expect(toRupeeWords(-0.001)).toBe('Zero Rupees Only');
  });
});

describe('commas', () => {
  it('refuses a comma after the decimal point', () => {
    expect(() => toRupeeWords('1.234,56')).toThrow('Invalid number format: "1.234,56"');
    expect(() => toIndianWords('1.234,56')).toThrow(TypeError);
    expect(toRupeeWords('1,234.56,')).toBe(toRupeeWords(1234.56));
  });
});

describe('empty wording options', () => {
  it('leaves no stray spaces', () => {
    expect(toRupeeWords(-5, { negativePrefix: '' })).toBe('Rupees Five Only');
    expect(toRupeeWords(-5, { negativePrefix: '', case: 'sentence' })).toBe('Rupees five only');
    expect(toRupeeWords(1.5, { decimalConnector: '' })).toBe('Rupees One Fifty Paise Only');
    expect(toRupeeWords(5, { currencyPlural: '' })).toBe('Five Only');
    expect(toRupeeWords(0, { currencyPlural: '' })).toBe('Zero Only');
    expect(toRupeeWords(0.5, { fractionalPlural: '', showOnly: false })).toBe('Fifty');
    expect(toIndianWords(-5, { negativePrefix: '' })).toBe('Five');
  });
});

describe('very long digit strings', () => {
  it('does not overflow the stack', () => {
    const digits = '9'.repeat(100_000);
    for (const scale of ['indian', 'crore'] as const) {
      expect(integerStringToWords(digits, scale).endsWith('Nine Hundred Ninety-Nine')).toBe(true);
    }
  });

  it('repeats the top scale word in the same way as before', () => {
    expect(integerStringToWords('1' + '0'.repeat(38))).toBe('One Maha Shankh Maha Shankh');
    expect(integerStringToWords('1' + '0'.repeat(20) + '5')).toBe('One Hundred Maha Shankh Five');
    expect(integerStringToWords('100000050000000', 'crore')).toBe('One Crore Five Crore');
  });
});
