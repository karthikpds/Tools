const test = require("node:test");
const assert = require("node:assert/strict");
const { formatJson } = require("../assets/json.js");

test("formats like JSON.stringify", () => {
  const value = { a: [1, -2.5, { b: null }], empty: {}, none: [], text: 'q"\\\n\u2028é👋', yes: true, no: false };
  const compact = JSON.stringify(value);
  for (const indent of ["  ", "    ", "\t", ""]) {
    assert.equal(formatJson(compact, indent), JSON.stringify(value, null, indent));
    assert.equal(formatJson(JSON.stringify(value, null, 3), indent), JSON.stringify(value, null, indent));
  }
  for (const scalar of ["1", '"a"', "null", " true "]) assert.equal(formatJson(scalar), scalar.trim());
});

test("keeps numbers, repeated keys and key order as written", () => {
  const text = '{"b":12345678901234567890,"1":1.0,"b":1E5}';
  assert.equal(formatJson(text, ""), text);
});

test("accepts and rejects the same text as JSON.parse", () => {
  const accepts = (parse, text) => {
    try {
      parse(text);
      return true;
    } catch {
      return false;
    }
  };
  // Breaks valid JSON in random ways, using a fixed seed so failures repeat.
  let seed = 1;
  const random = (max) => (seed = (seed * 48271) % 2147483647) % max;
  const base = '{"a":[1,-0.5e+3,true],"b":{"c":"x\\u00e9\\n"},"d":[],"e":null}';
  const pieces = [...'{}[],:"\\ -+.eE019tn\n\t\u00a0', "true", "null", "\\u12", "'"];
  let valid = 0;
  for (let i = 0; i < 50_000; i++) {
    let text = base;
    for (let edits = 1 + random(3); edits > 0; edits--) {
      const at = random(text.length + 1);
      text = text.slice(0, at) + (random(2) ? pieces[random(pieces.length)] : "") + text.slice(at + random(3));
    }
    const expected = accepts(JSON.parse, text);
    assert.equal(accepts(formatJson, text), expected, JSON.stringify(text));
    if (expected) {
      valid++;
      assert.deepEqual(JSON.parse(formatJson(text)), JSON.parse(text));
    }
  }
  assert.ok(valid > 1000);
});

test("explains where the problem is", () => {
  const cases = [
    ['{\n  "a": 1\n  "b": 2\n}', 'Line 3, column 3: expected "," or "}".'],
    ["[1, 2,]", 'Line 1, column 7: extra comma before "]".'],
    ['{\n  "a": 1,\n}', 'Line 3, column 1: extra comma before "}".'],
    ["{'a': 1}", "Line 1, column 2: strings need double quotes, not single quotes."],
    ["{a: 1}", "Line 1, column 2: expected a property name in double quotes."],
    ['["abc]', "Line 1, column 2: this string is not closed, or contains a line break or an invalid escape."],
    ["[1", 'Line 1, column 3: expected "," or "]", but the text ends here.'],
    ['{"a" "b"}', 'Line 1, column 6: expected ":" after the property name.'],
    ['{"a":1 "b":2}', 'Line 1, column 8: expected "," or "}".'],
    ["1 2", "Line 1, column 3: expected the end of the JSON, but found more text."],
  ];
  for (const [text, message] of cases) {
    assert.throws(() => formatJson(text), { message });
  }
});
