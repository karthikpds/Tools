// Text <-> Base64, treating text as UTF-8 so emoji and accents survive.

function encodeBase64(text, { urlSafe = false } = {}) {
  const bytes = new TextEncoder().encode(text);

  // Convert in chunks: passing a huge array to fromCharCode overflows the stack.
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }

  const encoded = btoa(binary);
  return urlSafe
    ? encoded.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
    : encoded;
}

// Accepts standard and URL-safe Base64, with or without padding or line breaks.
function decodeBase64(input) {
  const encoded = input
    .replace(/\s+/g, "")
    .replaceAll("-", "+")
    .replaceAll("_", "/")
    .replace(/={1,2}$/, "");

  const invalid = encoded.match(/[^A-Za-z0-9+/]/u);
  if (invalid) {
    throw new Error(`Not valid Base64: unexpected character "${invalid[0]}".`);
  }
  if (encoded.length % 4 === 1) {
    throw new Error("Not valid Base64: it looks cut off.");
  }

  const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    throw new Error("This is valid Base64, but it contains binary data rather than text.");
  }
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  module.exports = { encodeBase64, decodeBase64 };
}
