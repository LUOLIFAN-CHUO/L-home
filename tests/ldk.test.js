import assert from "node:assert/strict";
import test from "node:test";
globalThis.L_HOME_LDK = true;
const { ldkIdeas } = await import("../src/ldkIdeas.js");
const { warning, rect, balconyRoute, make, move, overlap } =
  await import("../src/layout.js");
for (const [i, idea] of ldkIdeas.entries()) {
  test(idea.name, () => {
    const items = idea.furniture();
    const desks = items.filter((f) => f.type === "desk");
    assert.deepEqual(
      desks.map((f) => [f.w, f.d]),
      [
        [120, 60],
        [i ? 110 : 120, 60],
      ],
    );
    assert.equal(items.filter((f) => f.type === "chair").length, 2);
    assert.equal(items.find((f) => f.type === "bed").w, i ? 140 : 160);
    for (const f of items) {
      assert.equal(warning(f, items), "", f.name);
      assert.ok(!overlap(rect(f), [279, 430, 264, 80]), f.name);
    }
    const path = balconyRoute(items);
    assert.ok(path.at(-1)?.[1] >= 860);
    assert.ok(path.every(([x]) => x <= 271));
    assert.deepEqual(
      balconyRoute([...items, make("custom", 7, 735, 0, { w: 264, d: 30 })]),
      [],
    );
    assert.equal(move(desks[0], -20, 648, items, false).x, 7);
  });
}

const { scene } = await import("../src/models.js");
test("完整墙和矮墙下柜门把手均在墙内", () => {
  for (const full of [true, false]) {
    const faces = scene([], full);
    for (const face of faces)
      for (const [x, y, z] of face.slice(0, 3)) {
        assert.ok([x, y, z].every(Number.isFinite));
        if (y > 100 && y < 750) assert.ok(x >= -7 && x <= 557);
      }
  }
});
