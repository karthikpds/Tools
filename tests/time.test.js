const test = require("node:test");
const assert = require("node:assert/strict");
const { parseTimestamp, toDateTimeInput, relativeTime } = require("../assets/time.js");

test("works out the unit of a timestamp", () => {
  const cases = [
    ["1735689600", "seconds", "2025-01-01T00:00:00.000Z"],
    ["1735689600.123", "seconds", "2025-01-01T00:00:00.123Z"],
    ["1735689600123", "milliseconds", "2025-01-01T00:00:00.123Z"],
    ["1735689600123456", "microseconds", "2025-01-01T00:00:00.123Z"],
    ["1735689600123456789", "nanoseconds", "2025-01-01T00:00:00.123Z"],
    [" 0 ", "seconds", "1970-01-01T00:00:00.000Z"],
    ["-86400", "seconds", "1969-12-31T00:00:00.000Z"],
  ];
  for (const [input, unit, iso] of cases) {
    const result = parseTimestamp(input);
    assert.equal(result.unit, unit);
    assert.equal(result.date.toISOString(), iso);
  }
});

test("rejects text that is not a timestamp", () => {
  for (const input of ["", "abc", "1e5", "2025-01-01", "0x10", "1."]) {
    assert.throws(() => parseTimestamp(input), /digits only/);
  }
  assert.throws(() => parseTimestamp("9".repeat(30)), /too large/);
});

test("date picker values read back as the same moment", () => {
  for (const iso of ["2025-01-01T00:00:00Z", "2024-07-09T23:59:58Z", "0900-03-04T05:06:07Z"]) {
    const date = new Date(iso);
    const value = toDateTimeInput(date);
    assert.match(value, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/);
    // Zones had odd offsets before standard time, so only check modern dates exactly.
    if (date.getUTCFullYear() > 1970) assert.equal(new Date(value).getTime(), date.getTime());
  }
});

test("describes times relative to now", () => {
  const now = new Date("2025-01-01T00:00:00Z");
  const after = (seconds) => relativeTime(new Date(now.getTime() + seconds * 1000), now);
  assert.equal(after(0), "now");
  assert.equal(after(-0.4), "now");
  assert.equal(after(-1), "1 second ago");
  assert.equal(after(59), "in 59 seconds");
  assert.equal(after(-3 * 3600), "3 hours ago");
  assert.equal(after(5 * 86400), "in 5 days");
  assert.equal(after(-800 * 86400), "2 years ago");
});
