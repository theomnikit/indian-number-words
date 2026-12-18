/**
 * Indian number-to-words: lakh/crore English, international (million/billion), and Hindi, plus cheque lines.
 * Pure functions, no dependencies.
 *
 * Hindi words follow the Unicode CLDR spell-out rules (hi), 0-99 irregular words plus scale words
 * (सौ, हज़ार, लाख, करोड़, अरब, खरब).
 */

export type NumberSystem = 'indian' | 'international';
export type Language = 'en' | 'hi';

/** Largest whole amount accepted by amountToWords (rupees); keeps paise exact in a JS number. */
export const MAX_AMOUNT = 9_999_999_999_999.99;

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'] as const;
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'] as const;

function underHundred(n: number): string {
  if (n < 20) return ONES[n]!;
  const tens = TENS[Math.floor(n / 10)]!;
  const ones = ONES[n % 10]!;
  return ones ? `${tens} ${ones}` : tens;
}

function underThousand(n: number): string {
  const hundreds = Math.floor(n / 100);
  const tail = underHundred(n % 100);
  const head = hundreds ? `${ONES[hundreds]} Hundred` : '';
  return head && tail ? `${head} ${tail}` : head || tail;
}

const INDIAN_SCALE = [
  { value: 10_000_000, name: 'Crore' },
  { value: 100_000, name: 'Lakh' },
  { value: 1_000, name: 'Thousand' },
] as const;

const INTERNATIONAL_SCALE = [
  { value: 1_000_000_000_000, name: 'Trillion' },
  { value: 1_000_000_000, name: 'Billion' },
  { value: 1_000_000, name: 'Million' },
  { value: 1_000, name: 'Thousand' },
] as const;

/**
 * A whole number in English words. Fractions are dropped, the sign is ignored (use amountToWords for "Minus").
 * Indian system: Crore, Lakh, Thousand. Above 999 crore the count of crores is spelled by the same rule.
 */
export function numberToWords(value: number, system: NumberSystem = 'indian'): string {
  const n = Math.floor(Math.abs(value));
  if (!Number.isFinite(n) || n === 0) return 'Zero';
  const scale = system === 'indian' ? INDIAN_SCALE : INTERNATIONAL_SCALE;
  const parts: string[] = [];
  let rest = n;
  for (const step of scale) {
    const count = Math.floor(rest / step.value);
    if (count > 0) {
      parts.push(`${count > 999 ? numberToWords(count, system) : underThousand(count)} ${step.name}`);
      rest -= count * step.value;
    }
  }
  if (rest > 0) parts.push(underThousand(rest));
  return parts.join(' ');
}

const HI_0_99 = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', // 0-9
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पन्द्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', // 10-19
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस', // 20-29
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस', // 30-39
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चौवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास', // 40-49
  'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ', // 50-59
  'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर', // 60-69
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी', // 70-79
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी', // 80-89
  'नब्बे', 'इक्यानबे', 'बानबे', 'तिरानबे', 'चौरानबे', 'पंचानबे', 'छियानबे', 'सत्तानबे', 'अट्ठानबे', 'निन्यानबे', // 90-99
] as const;

type Scale = readonly (readonly [number, string])[];
const HI_SCALE: Scale = [[1e11, 'खरब'], [1e9, 'अरब'], [1e7, 'करोड़'], [1e5, 'लाख'], [1e3, 'हज़ार'], [100, 'सौ']];

function hindiScaled(n: number): string {
  if (n < 100) return HI_0_99[n]!;
  for (const [value, name] of HI_SCALE) {
    if (n >= value) {
      const count = Math.floor(n / value);
      const rest = n % value;
      const h = `${hindiScaled(count)} ${name}`;
      return rest ? `${h} ${hindiScaled(rest)}` : h;
    }
  }
  return '';
}

/** A whole number in Hindi (Devanagari) words on the Indian scale: 125000 -> "एक लाख पच्चीस हज़ार". */
export function numberToHindiWords(value: number): string {
  const n = Math.floor(Math.abs(value));
  if (!Number.isFinite(n)) return HI_0_99[0]!;
  return hindiScaled(n);
}

export interface AmountOptions {
  /** 'en' (default) or 'hi'. */
  language?: Language;
  /** English only: 'indian' (default) or 'international'. */
  system?: NumberSystem;
  /** Put "Rupees" / "रुपये" in front. Default true. */
  currencyWords?: boolean;
  /** Close with "Only" / "मात्र". Default true. */
  suffixOnly?: boolean;
}

export interface AmountResult {
  /** The full cheque line, e.g. "Rupees One Lakh Twenty Five Thousand Only". */
  cheque: string;
  /** The amount alone, without Rupees/Only. */
  words: string;
  rupees: number;
  paise: number;
  negative: boolean;
}

/**
 * A rupee amount as a cheque line. Money is held in paise internally, so 1234.35 never turns into 34 paise.
 * Throws RangeError for NaN, Infinity or amounts above MAX_AMOUNT.
 */
export function amountToWords(amount: number, options: AmountOptions = {}): AmountResult {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) throw new RangeError('amount must be a finite number');
  if (Math.abs(amount) > MAX_AMOUNT) throw new RangeError('amount is too large');
  const { language = 'en', system = 'indian', currencyWords = true, suffixOnly = true } = options;
  const totalPaise = Math.round(Math.abs(amount) * 100);
  const rupees = Math.floor(totalPaise / 100);
  const paise = totalPaise % 100;
  const negative = amount < 0 && totalPaise > 0;
  const hi = language === 'hi';
  const rw = hi ? numberToHindiWords(rupees) : numberToWords(rupees, system);
  const pw = paise > 0 ? (hi ? numberToHindiWords(paise) : numberToWords(paise, system)) : '';
  const bare = pw ? (hi ? `${rw} और ${pw} पैसे` : `${rw} and ${pw} Paise`) : rw;
  const pieces: string[] = [];
  if (negative) pieces.push(hi ? 'ऋण' : 'Minus');
  if (currencyWords) pieces.push(hi ? 'रुपये' : 'Rupees');
  pieces.push(bare);
  if (suffixOnly) pieces.push(hi ? 'मात्र' : 'Only');
  const words = negative ? `${hi ? 'ऋण' : 'Minus'} ${bare}` : bare;
  return { cheque: pieces.join(' '), words, rupees, paise, negative };
}

/** Indian digit grouping: 1234567.5 -> "12,34,567.5"; works for negatives and decimals. */
export function formatIndian(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  const [int, frac] = Math.abs(value).toString().split('.');
  const last3 = int!.length > 3 ? int!.slice(-3) : int!;
  const rest = int!.length > 3 ? int!.slice(0, -3) : '';
  const head = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return `${value < 0 ? '-' : ''}${head}${frac ? '.' + frac : ''}`;
}
