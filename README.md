# indian-number-words

Indian number to words: lakh and crore in English and Hindi, an international (million/billion) option, and cheque-style rupee amounts with paise. Zero dependencies, TypeScript types, ESM and CommonJS.

## Install

```sh
npm install indian-number-words
```

## Usage

```ts
import { numberToWords, numberToHindiWords, amountToWords, formatIndian } from 'indian-number-words';

// 1. English, Indian system (default) or international
numberToWords(125000);                       // "One Lakh Twenty Five Thousand"
numberToWords(25_00_00_000);                 // "Twenty Five Crore"
numberToWords(25_00_00_000, 'international'); // "Two Hundred Fifty Million"

// 2. Hindi (Devanagari)
numberToHindiWords(125000);                  // "एक लाख पच्चीस हज़ार"

// 3. Cheque line with paise, English or Hindi
amountToWords(1234.35).cheque;
// "Rupees One Thousand Two Hundred Thirty Four and Thirty Five Paise Only"
amountToWords(125000, { language: 'hi' }).cheque;
// "रुपये एक लाख पच्चीस हज़ार मात्र"

formatIndian(1234567.5);                     // "12,34,567.5"
```

Money is held in paise internally, so 1234.35 never turns into "Thirty Four Paise". Amounts up to 9,999,999,999,999.99 are accepted; `amountToWords` throws `RangeError` beyond that or for NaN/Infinity. Hindi words follow the Unicode CLDR spell-out rules and are checked against a 305-number table in the tests.

Live tool: https://theomnikit.com/money/rupees-to-words

## License

MIT © 2026 theomnikit
