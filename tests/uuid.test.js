const test = require("node:test");
const assert = require("node:assert/strict");
const { generateUuids } = require("../assets/uuid.js");

for (const version of [4, 7]) {
  test(`version ${version} UUIDs are well formed and unique`, () => {
    const uuids = generateUuids(version, 1000);
    const pattern = new RegExp(`^[0-9a-f]{8}-[0-9a-f]{4}-${version}[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`);
    for (const uuid of uuids) assert.match(uuid, pattern);
    assert.equal(new Set(uuids).size, 1000);
  });
}

test("version 7 UUIDs contain the time and stay in order", () => {
  const now = Date.parse("2025-01-01T00:00:00.123Z");
  const uuids = generateUuids(7, 1000, now);
  for (const uuid of uuids) {
    assert.equal(parseInt(uuid.replaceAll("-", "").slice(0, 12), 16), now);
  }
  assert.deepEqual([...uuids].sort(), uuids);
  assert.ok(generateUuids(7, 1, now + 1)[0] > uuids.at(-1));
});
