const test = require("node:test");
const assert = require("node:assert/strict");
const { decodeJwt, jwtTimes } = require("../assets/jwt.js");

const encode = (text) => Buffer.from(text).toString("base64url");
const makeToken = (payload) => `${encode('{"alg":"HS256"}')}.${encode(payload)}.c2ln`;

test("reads the header and payload", () => {
  const token = makeToken('{"sub":"é👋","id":12345678901234567890}');
  for (const input of [token, `  Bearer ${token}\n`]) {
    const { header, payload } = decodeJwt(input);
    assert.deepEqual(header.value, { alg: "HS256" });
    assert.equal(payload.value.sub, "é👋");
    assert.equal(payload.formatted, '{\n  "sub": "é👋",\n  "id": 12345678901234567890\n}');
  }
});

test("reads unsigned tokens", () => {
  assert.deepEqual(decodeJwt(`${encode('{"alg":"none"}')}.${encode("{}")}.`).payload.value, {});
});

test("explains what is wrong with a token", () => {
  assert.throws(() => decodeJwt("hello"), /three parts/);
  assert.throws(() => decodeJwt("a.b.c.d.e"), /encrypted/);
  assert.throws(() => decodeJwt(`*.${encode("{}")}.`), /Can't read the header\. Not valid Base64/);
  assert.throws(() => decodeJwt(makeToken("{")), /Can't read the payload\. Line 1/);
  assert.throws(() => decodeJwt(makeToken("null")), /Can't read the payload\. It should be a JSON object/);
});

test("lists the time claims", () => {
  const now = new Date(1_000_000);
  assert.deepEqual(jwtTimes({ iat: 900, nbf: 950, exp: 1001 }, now), [
    { label: "Issued", date: new Date(900_000) },
    { label: "Valid from", date: new Date(950_000) },
    { label: "Expires", date: new Date(1_001_000) },
  ]);
  // A token has expired once the current time reaches exp.
  assert.equal(jwtTimes({ exp: 1000 }, now)[0].label, "Expired");
  assert.deepEqual(jwtTimes({ iat: "900", exp: 1e300 }, now), []);
});
