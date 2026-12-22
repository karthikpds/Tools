// Needs base64.js and json.js loaded first.

// Reads a token without checking its signature.
function decodeJwt(input) {
  const parts = input.trim().replace(/^Bearer\s+/i, "").split(".");
  if (parts.length === 5) {
    throw new Error("This token is encrypted (JWE), so it can't be read without its key.");
  }
  if (parts.length !== 3) {
    throw new Error("Not a JWT: it should have three parts separated by dots.");
  }
  return { header: decodeJwtPart("header", parts[0]), payload: decodeJwtPart("payload", parts[1]) };
}

function decodeJwtPart(name, encoded) {
  try {
    const text = decodeBase64(encoded);
    const formatted = formatJson(text);
    if (!formatted.startsWith("{")) throw new Error("It should be a JSON object.");
    return { formatted, value: JSON.parse(text) };
  } catch (e) {
    throw new Error(`Can't read the ${name}. ${e.message}`);
  }
}

// The standard time claims present in a payload, which are in Unix seconds.
function jwtTimes(payload, now = new Date()) {
  const expired = payload.exp * 1000 <= now.getTime();
  return [
    { label: "Issued", seconds: payload.iat },
    { label: "Valid from", seconds: payload.nbf },
    { label: expired ? "Expired" : "Expires", seconds: payload.exp },
  ]
    .filter(({ seconds }) => typeof seconds === "number")
    .map(({ label, seconds }) => ({ label, date: new Date(seconds * 1000) }))
    .filter(({ date }) => !Number.isNaN(date.getTime()));
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  Object.assign(globalThis, require("./base64.js"), require("./json.js"));
  module.exports = { decodeJwt, jwtTimes };
}
