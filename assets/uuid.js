// UUIDs as defined in RFC 9562. Version 4 is random; version 7 starts with the
// time, so later ones sort after earlier ones.

function formatUuid(bytes, version) {
  bytes[6] = (bytes[6] & 0x0f) | (version << 4);
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

function generateUuids(version, count, now = Date.now()) {
  // Version 7 UUIDs made together share a timestamp, so a 12-bit counter after it
  // keeps them in order. Starting below 2048 leaves room for 2048 of them.
  const start = crypto.getRandomValues(new Uint16Array(1))[0] & 0x7ff;
  if (version === 7 && count > 2048) throw new Error("Too many UUIDs to keep in order.");

  return Array.from({ length: count }, (_, i) => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    if (version === 7) {
      const view = new DataView(bytes.buffer);
      view.setUint32(0, Math.floor(now / 0x10000));
      view.setUint16(4, now % 0x10000);
      view.setUint16(6, start + i);
    }
    return formatUuid(bytes, version);
  });
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  module.exports = { generateUuids };
}
