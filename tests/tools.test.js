const test = require("node:test");
const assert = require("node:assert/strict");
const { encodeBase64, decodeBase64 } = require("../assets/base64.js");
const {
  CHARACTER_SETS,
  LOOKALIKES,
  randomIndex,
  generatePassword,
  passwordEntropy,
} = require("../assets/password.js");

const ALL_SETS = Object.keys(CHARACTER_SETS);

test("encoding matches Node's Base64 and decodes back", () => {
  for (const text of ["", "f", "fo", "foo", "héllo 👋 தமிழ்", "\uFEFFbom", "line\nbreak", "é".repeat(200_000)]) {
    assert.equal(encodeBase64(text), Buffer.from(text).toString("base64"));
    assert.equal(encodeBase64(text, { urlSafe: true }), Buffer.from(text).toString("base64url"));
    assert.equal(decodeBase64(encodeBase64(text)), text);
    assert.equal(decodeBase64(encodeBase64(text, { urlSafe: true })), text);
  }
});

test("decoding ignores whitespace and missing padding", () => {
  assert.equal(decodeBase64(" aGVs\nbG8= "), "hello");
  assert.equal(decodeBase64("aGVsbG8"), "hello");
});

test("decoding explains bad input", () => {
  assert.throws(() => decodeBase64("aGVs*G8="), /unexpected character "\*"/);
  assert.throws(() => decodeBase64("aGV=bG8="), /unexpected character "="/);
  assert.throws(() => decodeBase64("aGVs👋"), /unexpected character "👋"/);
  assert.throws(() => decodeBase64("aGVsb"), /cut off/);
  assert.throws(() => decodeBase64("/9j/4A=="), /binary data/);
});

test("passwords have the right length and include every chosen set", () => {
  for (const length of [4, 20, 64]) {
    for (let i = 0; i < 200; i++) {
      const password = generatePassword({ length, sets: ALL_SETS });
      assert.equal(password.length, length);
      for (const set of ALL_SETS) {
        assert.ok([...password].some((char) => CHARACTER_SETS[set].includes(char)));
      }
    }
  }
});

test("passwords use only the chosen characters", () => {
  assert.match(generatePassword({ length: 64, sets: ["digits"] }), /^[0-9]{64}$/);
  for (let i = 0; i < 200; i++) {
    const password = generatePassword({ length: 64, sets: ALL_SETS, skipLookalikes: true });
    assert.ok(![...password].some((char) => LOOKALIKES.includes(char)));
  }
});

test("password generation rejects impossible options", () => {
  assert.throws(() => generatePassword({ length: 20, sets: [] }));
  assert.throws(() => generatePassword({ length: 3, sets: ALL_SETS }));
});

test("random indexes are evenly spread", () => {
  const counts = new Array(88).fill(0);
  for (let i = 0; i < 88_000; i++) counts[randomIndex(88)]++;
  // Expected 1000 each; the bounds are more than 6 standard deviations away.
  assert.ok(Math.min(...counts) > 800 && Math.max(...counts) < 1200);
});

test("entropy counts the possible passwords", () => {
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9);
  close(passwordEntropy({ length: 10, sets: ["digits"] }), Math.log2(10 ** 10));
  // Two characters, one of each set, in either order.
  close(passwordEntropy({ length: 2, sets: ["digits", "lowercase"] }), Math.log2(2 * 10 * 26));
});
