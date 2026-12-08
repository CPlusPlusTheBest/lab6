// Generation of short codes: 7 random characters from 62 (A-Z, a-z, 0-9),
// 62^7 ≈ 3.5 * 10^12 combinations. crypto.randomInt gives a uniform,
// unpredictable distribution, so codes cannot be guessed one after another.
const { randomInt } = require('node:crypto');

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 7;

function generateCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i += 1) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
}

module.exports = { generateCode };
