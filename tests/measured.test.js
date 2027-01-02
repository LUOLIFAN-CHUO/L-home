import assert from "node:assert/strict";
import test from "node:test";
globalThis.L_HOME_MEASURED = true;
const { doors, freeSpace, make, warning, balconyRoute, rect } =
  await import("../src/layout.js");
const { measuredIdeas } = await import("../src/ideas.js");

test("开门后至墙角可用 220 cm", () => {
  const [x, , w] = doors[0];
  const probe = make("custom", x + w, 340, 0, { w: 1, d: 1 });
  assert.equal(freeSpace(probe, [])[1] + 1, 220);
});
test("灶台侧板至窗边柱面可用 235 + 150 cm", () => {
  const probe = make("custom", 300, 12, 0, { w: 1, d: 1 });
  const [l, r] = freeSpace(probe, []);
  assert.equal(l + 1 + r, 235 + 150);
});
test("实测版双桌、床、梳妆台均避开开门区，拉开帘子可通行", () => {
  for (const idea of measuredIdeas) {
    const items = idea.furniture();
    for (const f of items) assert.equal(warning(f, items), "", f.name);
    assert.equal(
      items.filter((f) => f.type === "desk" && f.w === 104).length,
      2,
    );
    assert.equal(items.find((f) => f.type === "bed").w, 140);
    assert.equal(items.find((f) => f.type === "vanity").w, 70);
    assert.equal(
      items.find((f) => f.type === "fridge").w,
      ["原沙发 136 cm", "小沙发 120 cm"].includes(idea.name) ? 72 : 49.7,
    );
    const curtain = items.find((f) => f.type === "curtain");
    assert.equal(rect(curtain)[2], 8);
    curtain.open = false;
    assert.deepEqual(balconyRoute(items), []);
    curtain.open = true;
    assert.ok(balconyRoute(items).length, idea.name);
  }
});
test("厨房末端凸出 60 cm，柱前净宽 290 cm，越过柱子净宽 350 cm", () => {
  const widthAt = (x) => {
    const probe = make("custom", x, 120, 0, { w: 1, d: 1 });
    const [, , up, down] = freeSpace(probe, []);
    return up + 1 + down;
  };
  assert.equal(widthAt(220), 290);
  assert.equal(widthAt(230), 350);
  assert.match(warning(make("custom", 218, 10, 0, { w: 2, d: 2 }), []), /重叠/);
});
test("右侧悬空部分下可摆 200 cm 高家具，只在超高且进入投影时提示", () => {
  const item = make("custom", 260, 7, 0, { w: 40, d: 45, h: 200 });
  assert.equal(warning(item, []), "");
  assert.match(warning({ ...item, h: 201 }, []), /200 cm/);
  assert.equal(warning({ ...item, h: 220, y: 67 }, []), "");
  assert.match(warning({ ...item, h: 220, y: 66 }, []), /200 cm/);
});
test("完整墙下的悬空结构从 200 cm 起，右墙外伸 60 cm，矮墙预览不遮挡", async () => {
  const { scene } = await import("../src/models.js");
  const underside = (full) =>
    scene([], full)
      .flatMap((face) => face.slice(0, 3))
      .filter(([x, , z]) => x === 221.5 && z === 200)
      .map(([, y]) => y);
  assert.deepEqual(new Set(underside(true)), new Set([7, 67]));
  assert.deepEqual(underside(false), []);
});
test("窗边视角保留开门位置及顶面，空房预览不修改家具", async () => {
  const { scene } = await import("../src/models.js");
  const items = measuredIdeas[0].furniture();
  const saved = structuredClone(items);
  const empty = scene([], true, undefined, true);
  assert.ok(
    empty
      .flatMap((face) => face.slice(0, 3))
      .some(([x, y, z]) => x === 85 && y === 293 && z === 200),
  );
  assert.ok(scene(items, true, undefined, true).length > empty.length);
  assert.deepEqual(items, saved);
});
test("两种沙发尺寸的门边、冰箱旁和墙角间隙", () => {
  const gaps = measuredIdeas
    .filter((idea) => ["原沙发 136 cm", "小沙发 120 cm"].includes(idea.name))
    .map((idea) => {
      const items = idea.furniture();
      const sofa = items.find((f) => f.type === "sofa");
      const fridge = items.find((f) => f.type === "fridge");
      return [
        sofa.w,
        sofa.x - doors[0][2],
        fridge.x - sofa.x - sofa.w,
        freeSpace(fridge, items)[1],
      ];
    });
  assert.deepEqual(gaps, [
    [136, 4, 4, 4],
    [120, 16, 8, 4],
  ]);
});
test("房门全开后门背到墙 60 cm，冰箱前方预留整扇门宽和取物余量", () => {
  const items = measuredIdeas
    .find((idea) => idea.name === "门后冰箱")
    .furniture();
  const fridge = items.find((f) => f.type === "fridge");
  const sofa = items.find((f) => f.type === "sofa");
  const [x, y, d, w] = rect(fridge);
  assert.deepEqual([w, d, fridge.h, fridge.r], [49.7, 59.5, 122, 270]);
  const [, doorY, , doorDepth] = doors[0];
  const [back, front, toDoor, side] = freeSpace(fridge, items);
  assert.equal(y + w + side - doorY - doorDepth, 60);
  assert.ok(back >= 6 && side >= 2 && y - doorY - doorDepth >= 2);
  assert.equal(sofa.w, 136);
  assert.equal(sofa.x - x - d, 92.5);
  assert.equal(front, 92.5);
  assert.equal(toDoor, 6);
  assert.ok(Math.abs(side - 4.3) < 1e-6);
  assert.ok(front >= w + 40);
});

test("双桌和沙发换边，家具尺寸不变，冰箱门和椅子后退均有空间", () => {
  const reference = measuredIdeas
    .find((i) => i.name === "门后冰箱")
    .furniture();
  const sizes = (items) =>
    items.map(({ name, w, d, h }) => [name, w, d, h]).sort();
  for (const name of ["错位双桌", "并排双桌"]) {
    const items = measuredIdeas.find((i) => i.name === name).furniture();
    assert.deepEqual(sizes(items), sizes(reference));
    const sofa = items.find((f) => f.type === "sofa");
    assert.equal(sofa.r, 0);
    assert.ok(sofa.x > 221.5 && sofa.y < 20);
    for (const desk of items.filter((f) => f.type === "desk")) {
      assert.equal(desk.r, 180);
      assert.ok(desk.y > 270);
    }
    const fridge = items.find((f) => f.type === "fridge");
    const behind = name === "错位双桌";
    assert.equal(fridge.r, behind ? 270 : 0);
    const gaps = freeSpace(fridge, items);
    assert.ok(gaps[behind ? 1 : 3] >= fridge.w + 20);
    assert.ok(gaps[behind ? 0 : 2] >= 6);
    assert.ok(
      balconyRoute(
        items.map((f) => (f.type === "chair" ? { ...f, y: f.y - 20 } : f)),
      ).length,
    );
  }
});
