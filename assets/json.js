const JSON_SPACE = /[ \t\n\r]*/y;
const JSON_STRING = /"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"/y;
const JSON_NUMBER_OR_WORD = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;

// Validates and re-indents JSON in one pass; an empty indent minifies it.
// Working on the text itself, rather than JSON.parse then JSON.stringify, keeps
// long numbers, repeated keys and key order exactly as written. It also gives
// errors a line and column in every browser.
function formatJson(text, indent = "  ") {
  const closers = []; // the brackets still to be closed, innermost last
  let pos = 0;
  let out = "";

  const newline = () => (indent ? "\n" + indent.repeat(closers.length) : "");

  const match = (pattern) => {
    pattern.lastIndex = pos;
    const found = pattern.exec(text);
    if (!found) return null;
    pos = pattern.lastIndex;
    return found[0];
  };

  const fail = (expected, { stringAllowed = false } = {}) => {
    const before = text.slice(0, pos);
    const lines = before.split("\n");
    let problem = `expected ${expected}`;
    if (pos >= text.length) {
      problem += ", but the text ends here";
    } else if (text[pos] === '"' && stringAllowed) {
      problem = "this string is not closed, or contains a line break or an invalid escape";
    } else if (text[pos] === "'") {
      problem = "strings need double quotes, not single quotes";
    } else if (/[}\]]/.test(text[pos]) && before.trimEnd().endsWith(",")) {
      problem = `extra comma before "${text[pos]}"`;
    }
    throw new Error(`Line ${lines.length}, column ${lines.at(-1).length + 1}: ${problem}.`);
  };

  const readKey = () => {
    match(JSON_SPACE);
    out += match(JSON_STRING) ?? fail("a property name in double quotes", { stringAllowed: true });
    match(JSON_SPACE);
    if (text[pos] !== ":") fail('":" after the property name');
    pos++;
    out += indent ? ": " : ":";
  };

  while (true) {
    match(JSON_SPACE);
    const open = text[pos];
    if (open === "{" || open === "[") {
      const close = open === "{" ? "}" : "]";
      pos++;
      match(JSON_SPACE);
      out += open;
      if (text[pos] !== close) {
        closers.push(close);
        out += newline();
        if (close === "}") readKey();
        continue; // read the first value inside
      }
      pos++;
      out += close;
    } else {
      out += match(JSON_STRING) ?? match(JSON_NUMBER_OR_WORD) ?? fail("a value", { stringAllowed: true });
    }

    // A value just ended: close finished brackets until a comma leads to the next one.
    while (true) {
      match(JSON_SPACE);
      if (closers.length === 0) {
        if (pos < text.length) fail("the end of the JSON, but found more text");
        return out;
      }
      const close = closers.at(-1);
      if (text[pos] === ",") {
        pos++;
        out += "," + newline();
        if (close === "}") readKey();
        break;
      }
      if (text[pos] !== close) fail(`"," or "${close}"`);
      pos++;
      closers.pop();
      out += newline() + close;
    }
  }
}

// Lets the tests load this file in Node; browsers skip it.
if (typeof module !== "undefined") {
  module.exports = { formatJson };
}
