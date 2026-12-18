import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { numberToWords, numberToHindiWords, amountToWords, formatIndian, MAX_AMOUNT } from '../src/index';

describe('numberToWords: the Indian system', () => {
  it('spells the small numbers a cheque is usually written for', () => {
    expect(numberToWords(0)).toBe('Zero');
    expect(numberToWords(7)).toBe('Seven');
    expect(numberToWords(13)).toBe('Thirteen');
    expect(numberToWords(20)).toBe('Twenty');
    expect(numberToWords(21)).toBe('Twenty One');
    expect(numberToWords(99)).toBe('Ninety Nine');
    expect(numberToWords(100)).toBe('One Hundred');
    expect(numberToWords(101)).toBe('One Hundred One');
    expect(numberToWords(999)).toBe('Nine Hundred Ninety Nine');
  });

  it('names thousand, lakh and crore at the right boundaries', () => {
    expect(numberToWords(1_000)).toBe('One Thousand');
    expect(numberToWords(99_999)).toBe('Ninety Nine Thousand Nine Hundred Ninety Nine');
    expect(numberToWords(100_000)).toBe('One Lakh');
    expect(numberToWords(125_000)).toBe('One Lakh Twenty Five Thousand');
    expect(numberToWords(9_999_999)).toBe('Ninety Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Nine');
    expect(numberToWords(10_000_000)).toBe('One Crore');
    expect(numberToWords(250_000_000)).toBe('Twenty Five Crore');
  });

  it('keeps counting in crore past a hundred crore, spelling the count by the same rule', () => {
    // Indian usage has no everyday word above crore, so 99,999 crore is spelled as a count of crores.
    expect(numberToWords(1_000_000_000)).toBe('One Hundred Crore');
    expect(numberToWords(15_000_000_000)).toBe('One Thousand Five Hundred Crore');
    expect(numberToWords(9_999_900_000_000)).toBe('Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Crore');
  });
});

describe('numberToWords: the international system', () => {
  it('names million, billion and trillion instead', () => {
    expect(numberToWords(1_000, 'international')).toBe('One Thousand');
    expect(numberToWords(1_000_000, 'international')).toBe('One Million');
    expect(numberToWords(250_000_000, 'international')).toBe('Two Hundred Fifty Million');
    expect(numberToWords(1_000_000_000, 'international')).toBe('One Billion');
    expect(numberToWords(1_000_000_000_000, 'international')).toBe('One Trillion');
    expect(numberToWords(1_234_567, 'international')).toBe('One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven');
  });

  it('spells the same amount two ways, which is the point of offering both', () => {
    expect(numberToWords(25_00_00_000, 'indian')).toBe('Twenty Five Crore');
    expect(numberToWords(25_00_00_000, 'international')).toBe('Two Hundred Fifty Million');
  });
});


describe('Hindi words, checked against the CLDR-derived table (305 numbers)', () => {
  const table = JSON.parse(readFileSync(join(__dirname, 'hindi-table.json'), 'utf8')) as { numbers: number[]; hi: string[] };
  it('matches every number in the table', () => {
    expect(table.numbers.length).toBeGreaterThan(300);
    table.numbers.forEach((n, i) => expect(numberToHindiWords(n)).toBe(table.hi[i]));
  });
  it('spot checks', () => {
    expect(numberToHindiWords(0)).toBe('शून्य');
    expect(numberToHindiWords(125_000)).toBe('एक लाख पच्चीस हज़ार');
    expect(numberToHindiWords(10_000_000)).toBe('एक करोड़');
  });
});

describe('amountToWords: the cheque line', () => {
  it('writes the default cheque line', () => {
    const r = amountToWords(125_000);
    expect(r.cheque).toBe('Rupees One Lakh Twenty Five Thousand Only');
    expect(r.words).toBe('One Lakh Twenty Five Thousand');
    expect(r.paise).toBe(0);
  });
  it('spells paise without float drift', () => {
    expect(amountToWords(1234.35).cheque).toBe('Rupees One Thousand Two Hundred Thirty Four and Thirty Five Paise Only');
    expect(amountToWords(0.07).paise).toBe(7);
  });
  it('options and negatives', () => {
    expect(amountToWords(500, { currencyWords: false }).cheque).toBe('Five Hundred Only');
    expect(amountToWords(500, { suffixOnly: false }).cheque).toBe('Rupees Five Hundred');
    expect(amountToWords(-500).cheque).toBe('Minus Rupees Five Hundred Only');
    expect(amountToWords(25_00_00_000, { system: 'international' }).cheque).toBe('Rupees Two Hundred Fifty Million Only');
    expect(amountToWords(0).cheque).toBe('Rupees Zero Only');
  });
  it('Hindi cheque line', () => {
    expect(amountToWords(125_000, { language: 'hi' }).cheque).toBe('रुपये एक लाख पच्चीस हज़ार मात्र');
    expect(amountToWords(10.5, { language: 'hi' }).cheque).toBe('रुपये दस और पचास पैसे मात्र');
  });
  it('refuses bad input', () => {
    expect(() => amountToWords(Number.NaN)).toThrow(RangeError);
    expect(() => amountToWords(Infinity)).toThrow(RangeError);
    expect(() => amountToWords(MAX_AMOUNT + 1)).toThrow(RangeError);
    expect(amountToWords(9_999_999_999_999).words).toBe('Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Nine Crore Ninety Nine Lakh Ninety Nine Thousand Nine Hundred Ninety Nine');
  });
});

describe('formatIndian', () => {
  it('groups 2-2-3', () => {
    expect(formatIndian(1234567.5)).toBe('12,34,567.5');
    expect(formatIndian(999)).toBe('999');
    expect(formatIndian(-100000)).toBe('-1,00,000');
  });
});
