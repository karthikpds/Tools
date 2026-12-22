const CHARACTER_SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/|~",
};
const LOOKALIKES = "Il1|O0o";

// Random integer in [0, max), for max up to 256. Bytes past the last full
// multiple of max are thrown away; a plain `byte % max` would favour low values.
function randomIndex(max) {
  const limit = 256 - (256 % max);
  const byte = new Uint8Array(1);
  do {
    crypto.getRandomValues(byte);
  } while (byte[0] >= limit);
  return byte[0] % max;
}

function characterPools({ sets, skipLookalikes = false }) {
  return sets.map((name) =>
    [...CHARACTER_SETS[name]].filter((char) => !skipLookalikes || !LOOKALIKES.includes(char)),
  );
}

// Every chosen set appears at least once. Redrawing the whole password until
// that holds keeps all valid passwords equally likely.
function generatePassword(options) {
  const pools = characterPools(options);
  if (pools.length === 0) throw new Error("Choose at least one character set.");
  if (options.length < pools.length) throw new Error("Too short to include every character set.");

  const all = pools.flat();
  let password;
  do {
    password = Array.from({ length: options.length }, () => all[randomIndex(all.length)]);
  } while (!pools.every((pool) => pool.some((char) => password.includes(char))));
  return password.join("");
}

// log2 of the number of passwords generatePassword can return, counted by
// inclusion-exclusion over the sets that could be missing.
function passwordEntropy(options) {
  const sizes = characterPools(options).map((pool) => pool.length);
  const total = sizes.reduce((sum, size) => sum + size, 0);

  let fraction = 0;
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let remaining = total;
    let sign = 1;
    sizes.forEach((size, i) => {
      if (mask & (1 << i)) {
        remaining -= size;
        sign = -sign;
      }
    });
    fraction += sign * (remaining / total) ** options.length;
  }
  return options.length * Math.log2(total) + Math.log2(fraction);
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  module.exports = { CHARACTER_SETS, LOOKALIKES, randomIndex, generatePassword, passwordEntropy };
}
