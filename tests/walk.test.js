import test from "node:test";
import assert from "node:assert/strict";
import {
  balconyRoute,
  fixed,
  warning,
  rect,
  walkingObstacles,
} from "../src/layout.js";
import {
  barPlan,
  bedPlan,
  bedViews,
  longPlan,
  longViews,
  canStand,
  dinnerPlan,
  dinnerViews,
  views,
  moveEye,
  look,
  obstacles,
} from "../src/walk/plan.js";
import { geometry } from "../src/render.js";
import { meal } from "../src/walk/dinner.js";
import { room } from "../src/walk/room.js";
import { renderer } from "../src/walk/perspective.js";
import {
  restPlan,
  restRoom,
  restObstacles,
  standClear,
  walkStart,
} from "../src/walk/rest.js";

const items = barPlan();
const walls = obstacles(items);

test("自由走动从吧台进入床边过道，避开画帘、圆几和床", () => {
  const plan = restPlan({ position: "foot", desk: true, open: true });
  const solids = restObstacles(plan);
  const eye = { ...walkStart };
  assert.ok(canStand(eye.x, eye.y, solids));
  moveEye(eye, solids, 165, 0);
  assert.ok(eye.x > 430 && eye.x < 468 && eye.y < 130);
  eye.yaw = 0;
  moveEye(eye, solids, 200, 0);
  assert.ok(eye.x <= 486.5 - 17);
  moveEye(eye, solids, 0, -75);
  moveEye(eye, solids, -120, 0);
  assert.ok(eye.x >= 413.5 + 17);
  assert.ok(!canStand(plan.lamp.x, plan.lamp.y, solids));
  assert.ok(canStand(450, 45, solids));
});

test("双帘打开可从吧台走至阳台，合帘后不会穿过或卡在帘布里", () => {
  for (const desk of [true, false])
    for (const open of [true, false]) {
      const solids = restObstacles(restPlan({ position: "foot", desk, open }));
      const eye = { ...walkStart, yaw: 0 };
      moveEye(eye, solids, 360, 0);
      assert.equal(eye.x > 677, desk && open);
      if (!desk) assert.ok(eye.x <= 405.5 - 17);
      if (desk && !open) assert.ok(eye.x <= 656.5 - 17);
      for (const x of [409.5, 659.5]) {
        const onTrack = { x, y: 260 };
        standClear(onTrack, solids);
        assert.ok(canStand(onTrack.x, onTrack.y, solids));
        assert.ok(Math.abs(x - onTrack.x) <= 22);
      }
    }
});

test("120 cm 床靠右柱，左侧放灯，窗帘收进窗洞且距床沿 50 cm", () => {
  for (const options of [
    {},
    { match: true },
    { open: true },
    { desk: true },
    { match: true, plain: true },
  ]) {
    const { items, eye, lamp } = restPlan(options);
    const bed = items.find((f) => f.type === "bed");
    const window = items.find((f) => f.name === "阳台侧床帘");
    const main = items.find((f) => f.name === "大帘");
    assert.deepEqual(rect(bed), [486.5, 10, 120, 200]);
    assert.equal(window.x - bed.x - bed.w, 50);
    assert.ok(window.y <= 127 && window.y + window.w >= 331);
    assert.ok(window.x + window.d <= 663);
    assert.equal(warning(window, items), "");
    assert.equal(bed.x - main.x - main.d, 73);
    assert.equal(window.color === main.color, !!options.match);
    assert.equal(window.open, !!options.open);
    assert.equal(main.open, !!options.desk);
    assert.deepEqual([eye.x, eye.y, eye.z], [546.5, 43, 89]);
    assert.deepEqual(lamp, { x: 450, y: 45 });
  }
  assert.deepEqual(restRoom(restPlan()).lamp, [450, 45, 70]);
});

test("100 + 80 双桌外沿与厨房台面齐平，画帘与大帘同移，床边多出 25 cm", () => {
  const [x, y, w, d] = fixed.find((f) => f[4] === "kitchen");
  for (const compactDesks of [true, false]) {
    const p = restPlan({ compactDesks, position: "foot", open: true });
    const desks = p.items.filter((f) => f.type === "desk");
    const chairs = p.items.filter((f) => f.type === "chair");
    const main = p.items.find((f) => f.name === "大帘");
    const print = p.items.find((f) => f.roller);
    assert.equal(desks[0].x, x + w + (compactDesks ? 0 : 5));
    assert.equal(desks[0].x + desks[0].w, desks[1].x);
    assert.deepEqual(
      desks.map((f) => f.w),
      [100, compactDesks ? 80 : 100],
    );
    for (const [i, desk] of desks.entries()) {
      assert.deepEqual([desk.h, desk.d], [70, 60]);
      assert.equal(desk.y + desk.d, y + d + (compactDesks ? 0 : 2));
      assert.equal(desk.x + desk.w / 2, chairs[i].x + chairs[i].w / 2);
      assert.equal(chairs[i].y - desk.y - desk.d, 4);
    }
    assert.equal(main.x, desks[1].x + desks[1].w + 4);
    assert.equal(print.x, main.x);
    assert.equal(p.deskGap, compactDesks ? 73 : 48);
    assert.equal(p.gap, 50);
    for (const item of p.items)
      assert.equal(warning(item, p.items), "", item.name);
  }
});

test("整窗帘位置固定，右侧台灯需挪床，壁灯保留靠墙布局", () => {
  const table = restPlan({ position: "right" });
  const wall = restPlan({ position: "wall" });
  assert.equal(table.gap, 88);
  assert.equal(wall.gap, 50);
  assert.equal(table.eye.x, wall.eye.x - 38);
  assert.equal(table.items.at(-1).x, wall.items.at(-1).x);
  assert.deepEqual(restRoom(table).lamp, [587.5, 45, 70]);
  assert.deepEqual(restRoom(wall).lamp, [597.5, 38, 112]);
});

test("窗边床尾的灯罩从两个枕头都能看全，双帘拉开时保留阳台通道", () => {
  const p = restPlan({ position: "foot", open: true, desk: true });
  const bed = p.items.find((f) => f.type === "bed");
  const curtain = p.items.find((f) => f.name === "阳台侧床帘");
  assert.deepEqual(rect(bed), [486.5, 10, 120, 200]);
  assert.deepEqual(p.lamp, { x: 625.5, y: 190 });
  assert.deepEqual(p.pillows, { window: 575.66, desk: 517.34 });
  assert.deepEqual(walkingObstacles(curtain), [[656.5, 114, 6, 35.84]]);
  for (const x of Object.values(p.pillows)) {
    // Signed distance from the lamp center to the sightline past the column.
    const dx = bed.x + bed.w - x,
      dy = curtain.y - p.eye.y;
    const clearance =
      (dx * (p.lamp.y - p.eye.y) - dy * (p.lamp.x - x)) / Math.hypot(dx, dy);
    assert.ok(clearance > 10);
  }
  const table = {
    id: "lampTest",
    type: "side",
    r: 0,
    x: p.lamp.x - 14,
    y: p.lamp.y - 14,
    w: 28,
    d: 28,
    h: 82,
  };
  const items = [...p.items, table];
  assert.equal(warning(table, items), "");
  assert.ok(balconyRoute(items).length);
});

test("窗边凹位放圆几时床不动，书桌帘可止于床尾，阳台窗仍全遮", () => {
  const p = restPlan({ position: "corner", footGap: true });
  const bed = p.items.find((f) => f.type === "bed");
  const desk = p.items.find((f) => f.name === "大帘");
  const window = p.items.find((f) => f.name === "阳台侧床帘");
  assert.deepEqual(p.lamp, { x: 631.5, y: 134 });
  assert.equal(p.lamp.x - 14 - bed.x - bed.w, 11);
  assert.equal(window.x - p.lamp.x - 14, 11);
  assert.equal(p.lamp.y - 14 - window.y, 6);
  assert.deepEqual(walkingObstacles(desk), [[405.5, 67, 8, 143]]);
  assert.deepEqual(walkingObstacles(window), [[656.5, 114, 6, 224]]);
  const faces = restRoom(p);
  assert.deepEqual(faces.lamp, [631.5, 134, 70]);
  // Horizontal faces above the pillow and in the middle of the room.
  for (const [y, h] of [
    [44, 200],
    [178, 240],
  ]) {
    const levels = faces
      .filter(([a, b, c]) => {
        if (a[2] < 180 || a[2] !== b[2] || a[2] !== c[2]) return false;
        const signs = [a, b, c].map((v, i) => {
          const w = [b, c, a][i];
          return (v[0] - 520) * (w[1] - y) - (v[1] - y) * (w[0] - 520);
        });
        return Math.min(...signs) >= 0 || Math.max(...signs) <= 0;
      })
      .map(([a]) => a[2]);
    assert.equal(Math.min(...levels), h);
  }
});

test("截图中的双桌、茶几和门后冰箱保留，吧台和两椅不占用阳台主通道", () => {
  const byType = (type) => items.filter((f) => f.type === type);
  assert.equal(byType("desk").length, 2);
  assert.equal(byType("barChair").length, 2);
  assert.deepEqual(byType("bar").map(rect), [[302.5, 250.5, 40, 120]]);
  assert.deepEqual(rect(byType("fridge")[0]), [7, 305, 72, 65.5]);
  const [x, , w] = rect(byType("dining")[0]);
  assert.equal(byType("bar")[0].x - (x + w), 91);
  for (const f of items) assert.equal(warning(f, items), "", f.name);
  assert.ok(balconyRoute(items).length);
});

test("按住 W 从走廊穿过房门，到达双桌与吧台之间", () => {
  const eye = { ...views[0] };
  assert.ok(eye.x < 0);
  moveEye(eye, walls, 365, 0);
  assert.ok(eye.x > 302 && eye.x < 343 && eye.y > 152 && eye.y < 230);
  moveEye(eye, walls, -365, 0);
  assert.ok(Math.abs(eye.x - views[0].x) < 0.001);
});

test("快速移动时也不能穿过吧台、椅子、墙和玻璃门中框，能绕过中框到阳台", () => {
  for (const [x, y, min, max] of [
    [360, 290, 350, 386],
    [234, 280, 235, 250],
    [-35, 225, -35, -14],
    [624, 228, 640, 650],
    [624, 263, 785, 794],
  ]) {
    const eye = { x, y, yaw: x === 360 ? Math.PI : 0, pitch: 0 };
    moveEye(eye, walls, 500, 0);
    assert.ok(eye.x >= min && eye.x <= max, JSON.stringify(eye));
    look(eye, Math.PI, 5);
    assert.ok(eye.pitch < Math.PI / 2);
  }
});

test("坐姿跟随过道侧的椅面，环顾保持坐姿，移动时从椅旁起身", () => {
  const seat = items.find((f) => f.type === "barChair");
  const eye = { ...views[4] };
  const position = () => [eye.x, eye.y, eye.z];
  const seated = [seat.x + seat.d / 2, seat.y + seat.w / 2, seat.h + 72];
  assert.deepEqual(position(), seated);
  look(eye, 0.1, 0.3);
  moveEye(eye, walls, 0, 0);
  assert.deepEqual(position(), seated);
  moveEye(eye, walls, 10, 0);
  assert.equal(eye.seated, false);
  assert.equal(eye.z, 155);
  assert.ok(eye.y < seat.y - 17 && eye.x > seated[0] + 9);
  assert.ok(
    walls.every(
      ([x, y, w, d]) =>
        !(
          eye.x > x - 17 &&
          eye.x < x + w + 17 &&
          eye.y > y - 17 &&
          eye.y < y + d + 17
        ),
    ),
  );
});

test("方桌靠短墙，左右各一把相向餐椅，右侧留在隔断帘内", () => {
  const plan = dinnerPlan();
  for (const f of plan) assert.equal(warning(f, plan), "", f.name);
  assert.deepEqual(plan.filter((f) => f.type === "squareTable").map(rect), [
    [346, 265.5, 70, 70],
  ]);
  const seats = plan.filter((f) => f.type === "diningChair");
  assert.deepEqual(
    seats.map((f) => f.r),
    [270, 90],
  );
  assert.equal(seats[0].x + seats[0].d + 15, 346);
  assert.equal(
    seats[1].x + seats[1].d + 1,
    plan.find((f) => f.type === "curtain").x,
  );
  assert.ok(!plan.some((f) => f.type === "bar"));
  assert.deepEqual(balconyRoute(plan), []);
});
test("能从门口走到餐桌，坐下后从沙发侧起身并绕过桌角去阳台", () => {
  const solids = obstacles(dinnerPlan());
  const eye = { ...dinnerViews[0] };
  function walkTo(x, y) {
    eye.yaw = Math.atan2(y - eye.y, x - eye.x);
    moveEye(eye, solids, Math.hypot(x - eye.x, y - eye.y), 0);
    assert.ok(Math.hypot(eye.x - x, eye.y - y) < 0.01, JSON.stringify(eye));
  }
  walkTo(145, 205);
  walkTo(313, 211);
  Object.assign(eye, dinnerViews[4]);
  assert.equal(eye.z, 116);
  moveEye(eye, solids, 2, 0);
  assert.equal(eye.z, 155);
  assert.ok(!eye.seated);
  walkTo(408, 233);
  walkTo(472, 251);
  walkTo(710, 268);
});
test("长桌收椅、开饭和四椅后退 20 cm 时，保留阳台通道和沙发前的空隙", () => {
  const tidy = longPlan(),
    served = longPlan(true);
  const chairs = (plan) => plan.filter((f) => f.type === "diningChair");
  const table = served.find((f) => f.type === "longTable");
  assert.deepEqual(rect(table), [292.5, 250.5, 50, 120]);
  assert.equal(table.h, 73);
  assert.equal(chairs(tidy).length, 2);
  for (const chair of chairs(tidy)) {
    assert.equal(chair.x + chair.d - table.x, 24);
    assert.ok(chair.h < table.h - 9);
    assert.ok(
      chair.y > table.y + 7 && chair.y + chair.w < table.y + table.w - 7,
    );
  }
  const coffee = tidy.find((f) => f.type === "dining");
  const sofa = tidy.find((f) => f.type === "sofa");
  assert.equal(sofa.y - coffee.y - coffee.d, 30);
  assert.equal(sofa.x + sofa.w / 2, coffee.x + coffee.w / 2);
  const pulled = longPlan(true);
  for (const f of pulled) {
    if (f.type === "chair") f.y += 20;
    if (f.type === "diningChair") f.x -= 20;
  }
  for (const plan of [served, pulled])
    for (const f of plan) assert.equal(warning(f, plan), "", f.name);
  for (const plan of [tidy, served, pulled])
    assert.ok(balconyRoute(plan).length);
});

test("长桌两份晚餐的餐具和菜肴均在桌面范围内", () => {
  const table = longPlan(true).find((f) => f.type === "longTable");
  const g = geometry();
  meal(g, table);
  assert.ok(g.faces.length);
  for (const face of g.faces)
    for (const [x, y] of face.slice(0, 3)) {
      assert.ok(x >= table.x && x <= table.x + table.d);
      assert.ok(y >= table.y && y <= table.y + table.w);
    }
});

test("长桌版可从门口进屋，从过道侧餐椅起身", () => {
  for (const served of [false, true]) {
    const solids = obstacles(longPlan(served));
    for (const v of longViews.filter((v) => !v.seated))
      assert.ok(canStand(v.x, v.y, solids), v.name);
    const eye = { ...longViews[0] };
    moveEye(eye, solids, 365, 0);
    assert.ok(eye.x > 280 && canStand(eye.x, eye.y, solids));
    if (served) {
      Object.assign(eye, longViews[4]);
      assert.equal(eye.z, 116);
      moveEye(eye, solids, 2, 0);
      assert.ok(!eye.seated && canStand(eye.x, eye.y, solids));
    }
  }
});

test("大帘与梁下画帘接齐，三幅帘子独立开合，通道需同时拉开大帘和窗侧帘", () => {
  for (const main of [true, false])
    for (const lower of [true, false])
      for (const window of [true, false]) {
        const items = bedPlan([main, lower, window]);
        const solids = obstacles(items);
        const curtains = items.filter((f) => f.type === "curtain");
        assert.deepEqual(
          curtains.map((f) => [...rect(f), f.h]),
          [
            [430.5, 67, 8, 268.5, 240],
            [430.5, 7, 8, 60, 200],
            [618.5, 114, 8, 224, 240],
          ],
        );
        assert.equal(canStand(422, 152, solids), main);
        assert.equal(canStand(630, 175, solids), window);
        assert.equal(
          solids.some(([x, y, w, d]) => x === 430.5 && y === 7 && d === 60),
          !lower,
        );
        for (const f of curtains) assert.equal(warning(f, items), "", f.name);
        assert.equal(balconyRoute(items).length > 0, main && window);
        for (const view of bedViews) {
          const eye = { ...view };
          if (eye.seated) moveEye(eye, solids, 1, 0);
          assert.ok(canStand(eye.x, eye.y, solids), view.name);
        }
      }
});

test("385 cm 净长内两张 100 cm 学习桌紧贴，160 cm 床架和帘子留出 17 cm 余量", () => {
  const items = bedPlan();
  const desks = items.filter((f) => f.type === "desk");
  const bed = items.find((f) => f.type === "bed");
  const main = items.find((f) => f.name === "大帘");
  assert.deepEqual(
    desks.map((f) => [...rect(f), f.h]),
    [
      [226.5, 10, 100, 60, 70],
      [326.5, 10, 100, 60, 70],
    ],
  );
  assert.deepEqual(rect(bed), [442.5, 10, 160, 200]);
  assert.deepEqual(
    [
      desks[0].x - 221.5,
      main.x - desks[1].x - 100,
      bed.x - main.x - main.d,
      606.5 - bed.x - bed.w,
    ],
    [5, 4, 4, 4],
  );
  for (const f of [bed, ...desks]) assert.equal(warning(f, items), "");

  assert.ok(
    !items.some((f) => ["windowTable", "windowChair"].includes(f.type)),
  );
});

test("双侧床帘版以双层吧台和两把软包吧椅替换长桌餐椅，坐下后可起身去阳台", () => {
  const items = bedPlan();
  assert.ok(!items.some((f) => ["longTable", "diningChair"].includes(f.type)));
  const bar = items.find((f) => f.type === "bar");
  const chairs = items.filter((f) => f.type === "barChair");
  assert.deepEqual(
    [...rect(bar), bar.h, bar.shelf],
    [302.5, 250.5, 40, 120, 98, true],
  );
  assert.equal(chairs.length, 2);
  for (const f of chairs) assert.deepEqual([f.w, f.d, f.h], [44, 46, 68]);
  for (const f of [bar, ...chairs]) assert.equal(warning(f, items), "");
  const eye = { ...bedViews[7] };
  assert.deepEqual([eye.x, eye.y, eye.z], [277.5, 280.5, 140]);
  moveEye(eye, obstacles(items), 1, 0);
  assert.ok(!eye.seated && canStand(eye.x, eye.y, obstacles(items)));
  for (const chair of chairs) chair.x -= 20;
  assert.ok(balconyRoute(items).length);
});

test("60 × 200 cm 画帘从梁底落地，原图等比贴地展示，卷起后隐藏", () => {
  const image = { width: 480, height: 1600 };
  const items = bedPlan();
  const faces = room(items, image);
  const { print } = faces;
  const ink = faces.filter((f) => f[3][3] === "print");
  assert.equal(ink.length, 2);
  const vertices = ink.flatMap((face) => face.slice(0, 3));
  assert.deepEqual(
    [...new Set(vertices.map((p) => p[2]))].sort((a, b) => a - b),
    [0, 200],
  );
  assert.deepEqual([print.width, print.height, print.top], [60, 200, 200]);
  assert.equal(print.top - print.height, 0);
  assert.deepEqual(restRoom(restPlan({ position: "corner" }), image).print, {
    ...print,
    center: print.center - 25,
  });
  assert.ok(ink.every((f) => f.slice(0, 3).every(([x]) => x < print.center)));
  assert.ok(faces.some((f) => f[3][3] === "linen" && f[0][0] > print.center));
  const desk = items.filter((f) => f.type === "desk").at(-1);
  const bed = items.find((f) => f.type === "bed");
  const main = items.find((f) => f.name === "大帘");
  assert.ok(print.center > desk.x + desk.w && print.center < bed.x);
  assert.ok(print.left + print.width <= main.y);
  assert.ok(
    Math.abs(print.width * image.height - print.height * image.width) < 0.0001,
  );
  assert.equal(room(bedPlan([true, true, true]), image).print, undefined);
});

test("各视角均可离线渲染，包括从门内回看走廊", () => {
  globalThis.devicePixelRatio = 1;
  globalThis.ImageData = class {
    constructor(w, h) {
      this.data = new Uint8ClampedArray(w * h * 4);
    }
  };
  const images = [];
  const canvas = {
    clientWidth: 240,
    clientHeight: 150,
    getContext: () => ({
      putImageData({ data }) {
        images.push(new Set(new Uint32Array(data.buffer)).size);
      },
    }),
  };
  for (const [plan, cameras] of [
    [items, views],
    [dinnerPlan(), dinnerViews],
    [longPlan(true), longViews],
    [longPlan(), longViews.slice(0, 4)],
    [bedPlan(), bedViews],
  ]) {
    const print =
      cameras === bedViews
        ? { width: 1, height: 2, data: new Uint8Array(8) }
        : null;
    const draw = renderer(canvas, room(plan, print));
    for (const view of cameras) draw(view, true);
    draw({ x: 65, y: 257, z: 155, yaw: Math.PI, pitch: -0.1 });
  }
  assert.equal(images.length, 33);
  assert.ok(
    images.every((n) => n > 120),
    JSON.stringify(images),
  );
  const plan = restPlan();
  let brightness;
  const lampView = renderer(
    {
      ...canvas,
      getContext: () => ({
        putImageData({ data }) {
          brightness = data.reduce((s, n) => s + n, 0);
        },
      }),
    },
    restRoom(plan),
  );
  for (const night of [true, false]) {
    const eye = { ...plan.eye, yaw: Math.PI - 0.2, pitch: -0.24, night };
    lampView({ ...eye, lampOn: false }, true);
    const off = brightness;
    lampView({ ...eye, lampOn: true }, true);
    assert.ok(brightness > off);
  }
});
