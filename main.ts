import { readFileSync } from 'node:fs';

// Fastest Bulk IBAN Checksum Validator in Node (make.fun)
// Per line: strip spaces, uppercase; valid iff length 15..34,
// /^[A-Z]{2}\d{2}[A-Z0-9]+$/, mod-97 of rearranged == 1.
// Output '<CC> VALID|INVALID', 'XX INVALID' if <2 leading ASCII letters.
const src = process.argv[2] ? readFileSync(process.argv[2], 'utf8')
                            : readFileSync(0, 'utf8');
const out = [];
for (let raw of src.split('\n')) {
  if (raw.endsWith('\r')) raw = raw.slice(0, -1);
  if (raw === '' && src.endsWith('\n')) continue;
  const s = raw.replace(/ /g, '').toUpperCase();
  const cc = /^[A-Z]{2}/.test(s) ? s.slice(0, 2) : 'XX';
  let valid = false;
  if (cc !== 'XX' && s.length >= 15 && s.length <= 34 &&
      /^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(s)) {
    const t = s.slice(4) + s.slice(0, 4);
    let rem = 0;
    for (let i = 0; i < t.length; i++) {
      const c = t.charCodeAt(i);
      if (c >= 65) rem = (rem * 100 + (c - 55)) % 97;
      else rem = (rem * 10 + (c - 48)) % 97;
    }
    valid = rem === 1;
  }
  out.push(cc + (valid ? ' VALID' : ' INVALID'));
}
process.stdout.write(out.join('\n') + (out.length ? '\n' : ''));
