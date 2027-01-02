import {
  vanityIdea,
  homeIdea,
  ideas,
  curtainIdeas,
  middleIdeas,
  balconyIdeas,
  compactIdeas,
  cinemaIdeas,
  projectionIdea,
  addIdea,
} from "../src/ideas.js";
import {
  screen,
  lens,
  seatEye,
  displayTarget,
  projectionSettings,
  toggleProjection,
} from "../src/projection.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  curtainPanels,
  catalog,
  blocks,
  balconyRoute,
  overlap,
  demo,
  rect,
  move,
  place,
  warning,
  make,
  freeSpace,
} from "../src/layout.js";
import { scene } from "../src/models.js";
import { draw } from "../src/render.js";

test("示例方案没有家具重叠或遮挡门口", () => {
  const items = demo();
  for (const item of items) assert.equal(warning(item, items), "", item.name);
});
test("单独添加每种家具时都能找到不碰墙的位置", () => {
  for (const f of catalog) {
    const placed = place({ ...f, r: 0 }, []);
    assert.equal(warning(placed, []), "", f.name);
  }
});
test("家具间距、旋转后的占地与贴齐", () => {
  const a = make("custom", 100, 130);
  const b = make("custom", 205, 130);
  assert.equal(freeSpace(a, [a, b])[1], 25);
  const snapped = move(b, 184, 130, [a, b], true);
  assert.equal(snapped.x, 180);
  assert.equal(move(b, 184, 130, [a, b], false).x, 184);
  assert.equal(warning(snapped, [a, b]), "");
  assert.match(warning({ ...snapped, x: 179 }, [a, b]), /重叠/);
  assert.deepEqual(rect({ ...a, r: 90 }), [100, 130, 50, 80]);
  assert.equal(freeSpace({ ...a, r: 90 }, [a, b])[1], 55);
});
test("地毯允许叠放，厨房、结构柱、门口和户型范围有提示", () => {
  const table = make("table", 250, 190);
  assert.equal(warning(table, [make("rug", 200, 160)]), "");
  assert.match(warning(make("custom", 20, 20), []), /重叠/);
  assert.match(warning(make("chair", 610, 10), []), /重叠/);
  assert.match(warning(make("chair", 21, 225), []), /开门/);
  assert.match(warning(make("chair", 540, 280), []), /开门/);
  assert.match(warning(make("chair", 800, 265), []), /超出/);
});
test("三维画面随家具移动、视角和墙高变化", () => {
  const furniture = make("bed", 410, 60);
  function frame(x, yaw, full, focusRoom = false) {
    let result;
    const canvas = {
      width: 360,
      height: 200,
      getContext: () => ({
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: ({ data }) => {
          result = data;
        },
      }),
    };
    draw(canvas, scene([{ ...furniture, x }], full), {
      yaw,
      pitch: 0.9,
      focusRoom,
    });
    assert.ok(result.some((v) => v > 0));
    return Buffer.from(result);
  }
  const a = frame(410, -0.32, false);
  assert.ok(!a.equals(frame(130, -0.32, false)));
  assert.ok(!a.equals(frame(410, 0.4, false)));
  assert.ok(!a.equals(frame(410, -0.32, true)));
  assert.ok(!a.equals(frame(410, -0.32, false, true)));
});

test("双人方案的两张桌子、两把椅子和双人床均未侵入墙体、开门区或其他家具", () => {
  assert.equal(ideas.length, 4);
  for (const idea of ideas) {
    const items = idea.furniture();
    const ofType = (type) => items.filter((f) => f.type === type);
    assert.equal(ofType("desk").length, 2);
    assert.equal(ofType("chair").length, 2);
    assert.deepEqual(
      ofType("bed").map((f) => [f.w, f.d]),
      [[140, 200]],
    );
    for (const f of items)
      assert.equal(warning(f, items), "", idea.name + f.name);
    for (const id of ["A", "B"]) {
      const chair = items.find((f) => f.name === "学习椅 " + id);
      const desk = items.find((f) => f.name === "书桌 " + id);
      assert.deepEqual([desk.w, desk.d], [120, 60], idea.name + desk.name);
      assert.equal(chair.x + chair.w / 2, desk.x + desk.w / 2);
      assert.equal(Math.abs(chair.r - desk.r), 180);
      assert.equal(
        desk.r === 0 ? chair.y - desk.y - desk.d : desk.y - chair.y - chair.d,
        20,
      );
    }
  }
});

test("观影方案保留双桌和 160 cm 床，电视面向沙发且视线避开外接显示器", () => {
  assert.equal(cinemaIdeas.length, 2);
  for (const idea of [...balconyIdeas, ...cinemaIdeas]) {
    const items = idea.furniture();
    for (const f of items)
      assert.equal(warning(f, items), "", idea.name + f.name);
    const bed = items.find((f) => f.type === "bed");
    assert.deepEqual([bed.w, bed.d], [160, 200]);
    const desks = items.filter((f) => f.type === "desk");
    assert.deepEqual(
      desks.map((f) => [f.w, f.d]),
      [
        [120, 60],
        [120, 60],
      ],
    );
    assert.equal(items.filter((f) => f.type === "chair").length, 2);
    const sofa = items.find((f) => f.type === "sofa");
    const tv = items.find((f) => ["tv", "screen"].includes(f.type));
    assert.equal(Math.abs(tv.r - sofa.r), 180);
    assert.equal(sofa.r === 0, tv.y > sofa.y);
    const center = tv.x + tv.w / 2;
    assert.ok(center >= sofa.x && center <= sofa.x + sofa.w);
    const line = [
      center - 1,
      Math.min(tv.y, sofa.y),
      2,
      Math.abs(tv.y - sofa.y),
    ];
    for (const f of [...desks, bed]) assert.ok(!overlap(line, rect(f)));
  }
});

test("窗边两套方案将床移出灶台正对区域，左右座的目标随电视位置变化", () => {
  for (const idea of balconyIdeas) {
    const items = idea.furniture();
    const bed = items.find((f) => f.type === "bed");
    assert.ok(bed.x >= 410);
    const sofa = items.find((f) => f.type === "sofa");
    const screen = items.find((f) => f.type === "screen");
    const [x, y, z] = displayTarget(items);
    assert.equal(x, screen.x + screen.w / 2);
    assert.ok(y > screen.y && y < screen.y + screen.d);
    assert.ok(z > 90 && z < 100);
    for (const side of ["left", "right"]) {
      const [sx, sy] = seatEye(sofa, side);
      assert.ok((y - sy) * Math.cos((sofa.r * Math.PI) / 180) > 200);
      assert.ok(Math.abs(sx - x) < 90);
    }
    assert.equal(displayTarget(items.filter((f) => f !== screen)), null);
  }
});
test("窗边 140 cm 床的沙发侧留出 52 cm，电视或投影居中", () => {
  for (const idea of compactIdeas) {
    const items = idea.furniture();
    for (const f of items)
      assert.equal(warning(f, items), "", idea.name + f.name);
    const bed = items.find((f) => f.type === "bed"),
      sofa = items.find((f) => f.type === "sofa");
    assert.deepEqual(rect(bed), [470, 10, 140, 200]);
    assert.equal(bed.x - sofa.x - sofa.w, 52);
    for (const f of items.filter((f) => f.type !== "rug"))
      assert.ok(!overlap(rect(f), [418, 10, 52, 205]), f.name);
    const desks = items.filter((f) => f.type === "desk");
    assert.deepEqual(
      desks.map((f) => [f.w, f.d]),
      [
        [120, 60],
        [120, 60],
      ],
    );
    const [x, y] = displayTarget(items, idea.projection);
    assert.equal(x, sofa.x + sofa.w / 2);
    assert.ok(y > sofa.y + sofa.d + 200);
    if (idea.projection) {
      const { lens, screen } = projectionSettings(idea.projection);
      assert.equal(screen.y - lens.y, 212);
      assert.ok(desks.every((f) => f.y > screen.y));
      const chairs = items.filter((f) => f.type === "chair");
      assert.equal(chairs.length, 2);
      assert.ok(
        chairs.every((f) => f.y + f.d < screen.y && f.h < screen.bottom),
      );
      const up = toggleProjection(idea.projection);
      assert.equal(projectionSettings(up).mode, "up");
      assert.deepEqual(
        displayTarget(items, up),
        displayTarget(items, idea.projection),
      );
      assert.deepEqual(toggleProjection(up), idea.projection);
    }
  }
});
test("双人投影的幕布在书桌和座椅之间，两个座位都能看到画面下沿", () => {
  const items = projectionIdea.furniture();
  for (const f of items) assert.equal(warning(f, items), "", f.name);
  const bed = items.find((f) => f.type === "bed");
  assert.deepEqual([bed.w, bed.d], [160, 200]);
  const desks = items.filter((f) => f.type === "desk");
  const chairs = items.filter((f) => f.type === "chair");
  assert.equal(desks.length, 2);
  assert.equal(chairs.length, 2);
  for (const desk of desks) {
    assert.deepEqual([desk.w, desk.d], [120, 60]);
    assert.ok(desk.y + desk.d < screen.y);
  }
  const sofa = items.find((f) => f.type === "sofa");
  assert.equal(sofa.x + sofa.w / 2, screen.x);
  assert.equal(lens.x, screen.x);
  assert.ok(Math.abs((lens.y - screen.y) / screen.w - 1.2) < 0.01);
  for (const side of ["left", "right"]) {
    const [x, y, z] = seatEye(sofa, side);
    assert.ok(side === "left" ? x < screen.x : x > screen.x);
    for (const chair of chairs) {
      assert.ok(screen.y < chair.y && chair.y + chair.d < y);
      assert.ok(chair.h < Math.min(z, screen.bottom));
    }
  }
});

test("中置床的隔断位于电视与床之间，窗边两人各有桌椅", () => {
  for (const [index, idea] of middleIdeas.entries()) {
    const items = idea.furniture();
    for (const f of items)
      assert.equal(warning(f, items), "", idea.name + f.name);
    const get = (type) => items.find((f) => f.type === type);
    const bed = get("bed"),
      sofa = get("sofa"),
      tv = get("tv"),
      panel = get("custom");
    assert.deepEqual([bed.w, bed.d], [140, 200]);
    assert.ok(sofa.x + rect(sofa)[2] < tv.x && tv.x + rect(tv)[2] <= panel.x);
    assert.ok(panel.x + panel.w <= bed.x);
    assert.equal(sofa.r, 270);
    assert.equal(tv.r, 90);
    const desks = items.filter((f) => f.type === "desk");
    assert.deepEqual(
      desks.map((f) => [f.w, f.d]),
      Array(2).fill([120, index ? 50 : 60]),
    );
    assert.equal(items.filter((f) => f.type === "chair").length, 2);
    assert.ok(desks.every((f) => f.x >= 360));
  }
});

test("每套方案的通道都连续，70 cm 宽的范围内没有家具、门扇或墙体", () => {
  for (const idea of [
    ...curtainIdeas,
    ...middleIdeas,
    ...ideas,
    ...cinemaIdeas,
    ...compactIdeas,
    ...balconyIdeas,
    projectionIdea,
  ]) {
    const items = idea.furniture();
    const barriers = [
      ...blocks,
      [0, 301, 85, 4],
      ...items.filter((f) => f.type !== "rug").map(rect),
    ];
    const path = balconyRoute(items);
    assert.deepEqual(path[0], [-35, 255], idea.name);
    assert.ok(path.at(-1)[0] >= 710, idea.name);
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [a, b] = path[i];
      assert.ok(a === x || b === y, idea.name);
      const swept = [
        Math.min(x, a) - 35,
        Math.min(y, b) - 35,
        Math.abs(a - x) + 70,
        Math.abs(b - y) + 70,
      ];
      assert.ok(!barriers.some((r) => overlap(r, swept)), idea.name);
    }
  }
});
test("中置横床的椅子后移至 70 cm 净宽仍能通过，再挪 1 cm 提示通路不足", () => {
  const items = middleIdeas[1].furniture();
  const chair = items.find((f) => f.type === "chair");
  chair.y += 3;
  assert.ok(balconyRoute(items).length > 0);
  chair.y += 1;
  assert.deepEqual(balconyRoute(items), []);
});
test("两把椅子拉出时，房门到阳台和衣柜前有连通的 70 cm 宽矩形通路", () => {
  // Rectangles connect with at least 70 × 70 cm of turning room.
  const windowRoute = [
    [15, 164, 70, 126],
    [15, 164, 431, 70],
    [376, 164, 70, 121],
    [376, 215, 344, 70],
  ];
  const routes = {
    窗边电视: windowRoute,
    窗边投影: windowRoute,
    窗边横床: [
      [15, 154, 70, 136],
      [15, 154, 370, 70],
      [315, 154, 70, 94],
      [315, 178, 405, 70],
      [550, 178, 70, 106],
    ],
    窗边分区: windowRoute,
    双人投影: [
      [15, 136, 70, 154],
      [15, 136, 705, 70],
      [550, 136, 70, 148],
    ],
    矮柜观影: [
      [15, 164, 70, 126],
      [15, 164, 434, 70],
      [379, 164, 70, 121],
      [379, 215, 341, 70],
    ],
    移动电视: [
      [15, 136, 70, 154],
      [15, 136, 705, 70],
      [550, 136, 70, 148],
    ],
    窗边并排: [
      [15, 153, 70, 137],
      [15, 153, 705, 70],
      [550, 153, 70, 131],
    ],
    错位背靠背: [
      [15, 160, 70, 130],
      [15, 160, 443, 70],
      [388, 160, 70, 126],
      [388, 216, 332, 70],
    ],
    对角独学: [
      [15, 160, 70, 130],
      [15, 160, 705, 70],
      [550, 160, 70, 124],
    ],
    学习与用餐: [
      [15, 168, 70, 122],
      [15, 168, 455, 70],
      [400, 168, 70, 117],
      [400, 215, 320, 70],
    ],
  };
  for (const idea of [
    ...ideas,
    ...cinemaIdeas,
    ...balconyIdeas,
    ...compactIdeas,
    projectionIdea,
  ]) {
    const barriers = [
      ...blocks,
      ...idea
        .furniture()
        .filter((f) => f.type !== "rug")
        .map(rect),
    ];
    const route = [[-8, 220, 93, 70], ...routes[idea.name]];
    for (const [index, part] of route.entries()) {
      assert.ok(
        !barriers.some((b) => overlap(part, b)),
        idea.name + " 第" + index + "段",
      );
      if (index) {
        const [x, y, w, d] = part,
          [a, b, c, e] = route[index - 1];
        assert.ok(Math.min(x + w, a + c) - Math.max(x, a) >= 70);
        assert.ok(Math.min(y + d, b + e) - Math.max(y, b) >= 70);
      }
    }
  }
});
test("选用布局保留旧方案，重复选用可独立编辑", () => {
  const saved = {
    active: "a",
    plans: [{ name: "窗边并排", id: "a", items: demo() }],
  };
  const snapshot = structuredClone(saved);
  const first = addIdea(saved, ideas[0]),
    second = addIdea(first, ideas[0]);
  assert.deepEqual(saved, snapshot);
  assert.equal(second.plans.length, 3);
  assert.equal(second.plans[2].name, "窗边并排 3");
  assert.equal(second.active, second.plans[2].id);
  assert.notEqual(first.active, second.active);
  assert.notEqual(first.plans[1].items[0].id, second.plans[2].items[0].id);
});

test("围帘方案分别保留双桌、电视、沙发和三段可开合的轨道", () => {
  for (const idea of curtainIdeas) {
    const items = idea.furniture();
    for (const item of items)
      assert.equal(warning(item, items), "", idea.name + item.name);
    for (const [type, count] of Object.entries({
      curtain: 3,
      bed: 1,
      sofa: 1,
      tv: 1,
      chair: 2,
      desk: 2,
    })) {
      assert.equal(items.filter((f) => f.type === type).length, count);
    }
    for (const f of items.filter((f) => f.type === "curtain")) {
      const [first, second] = curtainPanels(f);
      assert.equal(first[1], second[0]);
      const [a, b] = curtainPanels({ ...f, open: true });
      assert.ok(b[0] - a[1] > 70);
    }
    assert.ok(
      balconyRoute(items.map((f) => ({ ...f, open: true }))).length > 0,
    );
  }
});
test("双开帘的中间可通行，两端收拢的帘布仍占空间", () => {
  const curtain = make("curtain", 400, 8, 90, { w: 260 });
  assert.deepEqual(balconyRoute([curtain]), []);
  const open = { ...curtain, open: true };
  assert.ok(balconyRoute([open]).length > 0);
  // A rigid piece ends at y=250, 85.5 cm from the wall. The fabric at
  // the bottom of the open rail splits that gap into two smaller spaces.
  const tall = make("custom", 390, 8, 0, { w: 8, d: 242 });
  assert.ok(balconyRoute([tall]).length > 0);
  assert.deepEqual(balconyRoute([tall, open]), []);
});

test("窗帘分区保留厨房旁双桌、沙发旁冰箱和窗边床，拉开单帘可通往阳台", () => {
  const items = homeIdea.furniture();
  for (const f of items) assert.equal(warning(f, items), "", f.name);
  const get = (type) => items.filter((f) => f.type === type);
  const [sofa] = get("sofa"),
    [fridge] = get("fridge"),
    [bed] = get("bed"),
    [curtain] = get("curtain");
  assert.equal(get("curtain").length, 1);
  assert.equal(get("chair").length, 2);
  assert.equal(get("desk").length, 2);
  for (const desk of get("desk")) {
    assert.ok(desk.x > 221 && desk.x + desk.w < curtain.x);
    assert.ok(desk.y < sofa.y);
  }
  assert.ok(sofa.x + sofa.w < fridge.x && fridge.x + fridge.w < curtain.x);
  assert.ok(bed.x > curtain.x + curtain.d);
  assert.deepEqual(balconyRoute(items), []);
  curtain.open = true;
  assert.ok(balconyRoute(items).length > 0);
  assert.ok(!homeIdea.furniture().find((f) => f.type === "curtain").open);
});
test("各类家具都可渲染，绘制前后保持用户设定的尺寸、位置和颜色", () => {
  const items = catalog.map((f) => make(f.type, 220, 100, 90));
  const before = structuredClone(items);
  const faces = scene(items, false);
  assert.ok(faces.some((f) => f[3][3] === "cloth"));
  assert.ok(faces.some((f) => f[3][3] === "oak"));
  for (const face of faces)
    for (const point of face.slice(0, 3)) {
      assert.ok(point.every(Number.isFinite));
    }
  assert.deepEqual(items, before);
});

test("梳妆台和坐凳只占用短墙前的空位，保留原家具、衣柜门和开帘后的通道", () => {
  const items = vanityIdea.furniture();
  const withoutIds = (items) => items.map(({ id, ...other }) => other);
  assert.deepEqual(
    withoutIds(items.slice(0, -2)),
    withoutIds(homeIdea.furniture()),
  );
  for (const f of items) assert.equal(warning(f, items), "", f.name);
  const [vanity, stool] = items.slice(-2);
  assert.equal(vanity.type, "vanity");
  assert.equal(stool.type, "stool");
  assert.deepEqual(rect(vanity), [348, 293, 70, 40]);
  assert.deepEqual(rect(stool), [367, 250, 32, 32]);
  assert.equal(vanity.h, 130);
  items.find((f) => f.type === "curtain").open = true;
  assert.ok(balconyRoute(items).length > 0);
});

test("点击添加梳妆凳时跟随镜面朝向，默认位置被占用时另找空位", () => {
  for (const [r, dx, dy] of [
    [0, 0, 47],
    [90, -47, 0],
    [180, 0, -47],
    [270, 47, 0],
  ]) {
    const table = make("vanity", 310, 132, r);
    const seat = place(make("stool", 0, 0), [table]);
    const [x, y, w, d] = rect(table);
    assert.equal(seat.x + 16, x + w / 2 + dx);
    assert.equal(seat.y + 16, y + d / 2 + dy);
    const fallback = place(make("stool", 0, 0), [table, seat]);
    assert.equal(warning(fallback, [table, seat]), "");
  }
  const occupied = make("custom", 348, 293, 0, { w: 70, d: 40 });
  assert.equal(
    warning(place(make("vanity", 0, 0), [occupied]), [occupied]),
    "",
  );
});
