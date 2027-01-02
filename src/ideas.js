import { corner, hingeY, divider, clearance, wideWall } from "./measured.js";
import { make, uid, place } from "./layout.js";

// All dimensions, including the pulled-out chairs, are modelled in cm.
function essentials() {
  return [
    make("fridge", 226, 10),
    make("plant", 752, 292, 0, { w: 48, d: 48, h: 90 }),
  ];
}
function study(letter, x, north, gap = 20, d = 60, w = 120) {
  const seat = 50;
  const deskY = north ? 10 : 368 - d;
  const chairX = x + (w - seat) / 2;
  const chairY = north ? deskY + d + gap : deskY - gap - seat;
  return [
    make("desk", x, deskY, north ? 0 : 180, {
      w,
      d,
      h: 73,
      name: "书桌 " + letter,
      color: letter === "A" ? "#cfa67a" : "#dbbd98",
    }),
    make("chair", chairX, chairY, north ? 180 : 0, {
      w: seat,
      d: seat,
      name: "学习椅 " + letter,
      color: letter === "A" ? "#526963" : "#8b6e5d",
    }),
  ];
}

// An independent, editable approximation of the user's chosen layout.
export const homeIdea = {
  name: "窗帘分区",
  description:
    "双桌紧挨厨房，冰箱靠沙发，单道帘子分隔窗边的 140 cm 床。拉开帘子可去阳台。桌宽按 104 cm 估算，茶几下的地毯可单独删除。",
  descriptionJa:
    "キッチンの横に机を2台並べ、冷蔵庫はソファの隣へ。窓際の幅140 cmのベッドはカーテンで仕切ります。開けるとバルコニーに出られます。机の幅は各104 cmを想定。テーブル下のラグは個別に削除できます。",
  furniture: () => [
    ...study("A", 228, true, 17, 60, 104),
    ...study("B", 336, true, 17, 60, 104),
    make("rug", 109, 203, 0, {
      name: "燕麦色地毯",
      w: 154,
      d: 157,
      color: "#e6d9c3",
    }),
    make("sofa", 120, 294, 180, { w: 136, d: 72, h: 80, color: "#527c78" }),
    make("dining", 148, 215, 0, {
      name: "圆角茶几",
      w: 84,
      d: 52,
      h: 48,
      color: "#bf8758",
    }),
    make("fridge", 267, 300, 180, { w: 72, d: 66, color: "#d2d7d2" }),
    make("curtain", 456, 10, 90, { w: 320, color: "#e5d5c0" }),
    make("bed", 470, 10, 0, { w: 140, color: "#a0b7a2" }),
    make("plant", 752, 292, 0, { w: 48, d: 48, h: 90 }),
  ],
};

export const vanityIdea = {
  name: "梳妆台方案",
  description:
    "保留窗帘分区，冰箱右边的短墙放 70 × 40 cm 梳妆台，含镜高 130 cm。软垫凳可单独移动，拉开帘子后可通往阳台。",
  descriptionJa:
    "カーテンで寝室を仕切り、冷蔵庫の右の壁に幅70 × 奥行40 cmのドレッサーを配置。鏡を含めた高さは130 cmです。スツールは単独で動かせます。カーテンを開けてバルコニーへ。",
  furniture: () => {
    const items = homeIdea.furniture();
    items.push(place(make("vanity", 0, 0), items));
    items.push(place(make("stool", 0, 0), items));
    return items;
  },
};

// The door layout uses the actual fridge. Keep the two original presets for comparison.
function measuredFurniture(width, behindDoor = false) {
  const sofaX = behindDoor ? corner - 4 - width : width === 136 ? 89 : 101;
  const items = [
    ...study("A", 232, true, 17, 60, 104),
    ...study("B", 340, true, 17, 60, 104),
    make("rug", behindDoor ? sofaX - 10 : 95, 194, 0, {
      name: "燕麦色地毯",
      w: 147,
      d: 158,
      color: "#e6d9c3",
    }),
    make("sofa", sofaX, wideWall - 76, 180, {
      w: width,
      d: 72,
      h: 80,
      color: "#527c78",
    }),
    make("dining", behindDoor ? sofaX + 26 : 124, 211, 0, {
      name: "圆角茶几",
      w: 84,
      d: 52,
      h: 48,
      color: "#bf8758",
    }),
    globalThis.L_HOME_MEASURED && behindDoor
      ? make("fridge", 7 + 6, hingeY + 2 + 6, 270, {
          name: "Panasonic NR-B16C1-W",
          w: 49.7,
          d: 59.5,
          h: 122,
          color: "#f5f4ef",
          model: "NR-B16C1-W",
        })
      : make("fridge", 229, wideWall - 72, 180, {
          w: 72,
          d: 66,
          color: "#d2d7d2",
        }),
    make("curtain", divider - 8, 10, 90, {
      w: 320,
      h: clearance,
      open: true,
      color: "#e5d5c0",
    }),
    make("bed", divider + 5, 10, 0, { w: 140, color: "#a0b7a2" }),
    make("plant", 752, 292, 0, { w: 48, h: 90, d: 48 }),
  ];
  items.push(place(make("vanity", 0, 0), items));
  items.push(place(make("stool", 0, 0), items));
  return items;
}
// Start with fresh copies of the measured furniture so the comparison
// changes only positions and orientations, including the chair pull-out.
function swappedFurniture(behindDoor) {
  const items = measuredFurniture(136, true);
  const position = (type, x, y, r) =>
    Object.assign(
      items.find((f) => f.type === type),
      { x, y, r },
    );
  const desks = items.filter((f) => f.type === "desk");
  const chairs = items.filter((f) => f.type === "chair");
  desks.forEach((desk, i) => {
    const x = (behindDoor ? 143 : 89) + i * (desk.w + 4);
    const y = behindDoor && i === 1 ? 273 : wideWall - 3 - desk.d;
    const chair = chairs[i];
    Object.assign(desk, { x, y, r: 180 });
    Object.assign(chair, {
      x: x + (desk.w - chair.w) / 2,
      y: y - 17 - chair.d,
      r: 0,
    });
  });
  if (behindDoor) {
    position("sofa", 290, 11, 0);
    position("rug", 284, 9, 0);
    position("dining", 229, 19, 90);
    position("vanity", 359, 293, 180);
    position("stool", 358, 256, 180);
  } else {
    position("fridge", 230, 13, 0);
    position("sofa", 304, 11, 0);
    position("rug", 298, 9, 0);
    position("dining", 346, 116, 0);
  }
  return items;
}
export const swapIdeas = globalThis.L_HOME_MEASURED
  ? [
      {
        name: "错位双桌",
        description:
          "保留门后冰箱和 136 cm 沙发。两张桌子沿对面墙错开 21 cm，冰箱正面到近门书桌 70.5 cm。茶几转到沙发侧边，梳妆凳靠书桌一侧收好。",
        descriptionJa:
          "冷蔵庫はドア裏のまま。幅136 cmのソファをキッチン側に置き、向かいの机は21 cmずらして配置。冷蔵庫から机まで70.5 cm。テーブルはソファの横に置きます。",
        furniture: () => swappedFurniture(true),
      },
      {
        name: "并排双桌",
        description:
          "冰箱移到厨房和沙发之间。两张 104 cm 书桌沿 220 cm 墙段并排，两端和桌间各留 4 cm。茶几放在沙发前方 33 cm，稍偏向窗边。",
        descriptionJa:
          "冷蔵庫はキッチンとソファの間。220 cmの壁に幅104 cmの机を2台並べ、両端と机の間は各4 cm。テーブルはソファから33 cm離し、少し窓側に寄せています。",
        furniture: () => swappedFurniture(false),
      },
    ]
  : [];
export const measuredIdeas = globalThis.L_HOME_MEASURED
  ? [
      {
        name: "门后冰箱",
        description:
          "白色松下 NR-B16C1-W 正面朝向沙发，背后留 6 cm，冰箱正面到 136 cm 沙发留 92.5 cm。蓝色虚线按机身宽度估算开门范围，取物时建议先关房门。",
        descriptionJa:
          "白いNR-B16C1-Wをドア裏に配置。背面は6 cm、幅136 cmのソファまで92.5 cm。青の破線は本体幅で見積もった扉の可動域です。取り出す際は部屋のドアを閉めてください。",
        furniture: () => measuredFurniture(136, true),
      },
      {
        name: "原沙发 136 cm",
        description:
          "保留 136 cm 沙发，门扇、沙发、冰箱和墙角之间各留 4 cm。冰箱开门和散热空间需复核。",
        descriptionJa:
          "幅136 cmのソファを維持。ドア、ソファ、冷蔵庫、壁の間は各4 cmです。冷蔵庫の開閉と放熱スペースをご確認ください。",
        furniture: () => measuredFurniture(136),
      },
      {
        name: "小沙发 120 cm",
        description:
          "沙发换成 120 cm，离打开的门 16 cm，与冰箱相隔 8 cm。冰箱到墙角仍留 4 cm。",
        descriptionJa:
          "幅120 cmのソファなら、開けたドアまで16 cm、冷蔵庫まで8 cm。冷蔵庫と壁の間は4 cmです。",
        furniture: () => measuredFurniture(120),
      },
      ...swapIdeas,
    ]
  : [];

function lounge(tvX, tvY) {
  return [
    ...essentials(),
    make("rug", 90, 148, 0, { w: 195, d: 151, color: "#ece1cd" }),
    make("sofa", 94, 158, 270, { w: 126, d: 70, h: 78, color: "#69888a" }),
    make("tv", tvX, tvY, 90, { w: 100, d: 32, h: 42, name: "矮电视柜" }),
  ];
}

function partition(x, y, d) {
  return make("custom", x, y, 0, {
    w: 6,
    d,
    h: 132,
    name: "隔断背板",
    color: "#aa845c",
  });
}

function windowDesk(letter, y, x = 446) {
  const [desk, chair] = study(letter, 0, true);
  return [
    { ...desk, x, y, r: 270 },
    { ...chair, x: x + 80, y: y + 35, r: 90 },
  ];
}

export const middleIdeas = [
  {
    name: "中置床与双桌",
    description:
      "140 × 200 cm 床放在隔断与双桌之间，从床尾上下。两张 120 × 60 cm 书桌背靠床侧，坐下时背朝阳台。靠柱一侧的椅子后方仅余 38 cm，注意屏幕反光。",
    descriptionJa:
      "仕切りと机の間に140 × 200 cmのベッドを置き、足元から出入りします。120 × 60 cmの机を2台並べ、バルコニーを背に座ります。柱側の椅子の後ろは38 cm。画面への映り込みにも注意してください。",
    furniture: () => [
      ...lounge(254, 160),
      partition(290, 10, 250),
      make("bed", 302, 10, 0, { color: "#9bb3a1" }),
      ...windowDesk("A", 8),
      ...windowDesk("B", 130),
    ],
  },
  {
    name: "中置横床",
    description:
      "140 × 200 cm 床横放，床头朝阳台，床尾用电视柜背板分区。双桌沿长墙并排，各 120 × 50 cm。椅子离桌沿 10 cm 时，椅背到床侧约 73 cm，后退会占用通道。",
    descriptionJa:
      "140 × 200 cmのベッドを横向きに置き、枕元をバルコニーに、足元をテレビ台の背板で仕切ります。長い壁に120 × 50 cmの机を2台配置。机と椅子の間を10 cm空けると、背もたれとベッドの間は約73 cmです。椅子を引くと通路が狭くなります。",
    furniture: () => [
      ...lounge(246, 198),
      partition(282, 193, 140),
      make("bed", 292, 193, 90, { color: "#a1b7ac" }),
      ...study("A", 364, true, 10, 50),
      ...study("B", 488, true, 10, 50),
    ],
  },
];

function bedCurtain(name, x, y, w, r = 0) {
  return make("curtain", x, y, r, { w, name: name + "窗帘" });
}

// Keep the low-panel layouts available. The curtain alternatives replace
// the partition, leaving space for the rail, fabric and the wardrobe doors.
export const curtainIdeas = [
  {
    name: "横床围帘",
    description:
      "140 × 200 cm 横床，床侧和两端用三段窗帘围合。两把椅子收至离桌沿 2 cm，合帘后过道约 71 cm。学习时建议拉开长帘，给椅子留出空间。",
    descriptionJa:
      "横向きの140 × 200 cmのベッドを3枚のカーテンで囲みます。椅子を机から2 cmの位置まで戻すと、カーテンを閉じても通路は約71 cm。作業中は長いカーテンを開けると椅子を引きやすくなります。",
    furniture: () => [
      ...lounge(241, 198),
      make("bed", 288, 193, 90, { color: "#a1b7ac" }),
      ...study("A", 364, true, 2, 50),
      ...study("B", 488, true, 2, 50),
      bedCurtain("床尾", 278, 191, 142, 90),
      bedCurtain("床头", 490, 191, 142, 90),
      bedCurtain("床侧", 278, 183, 220),
    ],
  },
  {
    name: "双桌围帘",
    description:
      "140 × 200 cm 床位于两张 120 × 60 cm 书桌和电视之间。三面合帘遮住床铺，单独拉开床尾帘即可上下床。床头仍靠近冰箱。",
    descriptionJa:
      "120 × 60 cmの机2台とテレビの間に140 × 200 cmのベッドを配置。カーテンで3方向を囲み、足元だけ開けて出入りできます。枕元は冷蔵庫の近くです。",
    furniture: () => [
      ...lounge(254, 160),
      make("bed", 298, 10, 0, { color: "#9bb3a1" }),
      ...windowDesk("A", 8, 450),
      ...windowDesk("B", 130, 450),
      bedCurtain("电视侧", 288, 10, 202, 90),
      bedCurtain("书桌侧", 440, 10, 202, 90),
      bedCurtain("床尾", 288, 212, 160),
    ],
  },
];

export const ideas = [
  {
    name: "窗边并排",
    description:
      "两张 120 × 60 cm 书桌朝同一面墙，间隔 10 cm，共用左侧矮书柜。适合一起看题，靠阳台的座位更容易受到侧光影响。",
    descriptionJa:
      "同じ壁に向けて120 × 60 cmの机を10 cm離して並べ、左の低い本棚を共有します。一緒に資料を見るのに便利です。バルコニー側の席には横から光が入ります。",
    source: "goodroom · 双人书桌实例",
    url: "https://www.goodrooms.jp/journal/?p=63489",
    furniture: () => [
      ...essentials(),
      ...study("A", 358, true),
      ...study("B", 488, true),
      make("rug", 355, 61, 0, { w: 256, d: 110, color: "#e6e3d3" }),
      make("bed", 139, 228, 90, { color: "#9aafb9" }),
      make("shelf", 294, 10, 0, { w: 56, d: 34, h: 88, name: "共用书柜" }),
      make("sofa", 350, 257, 180, { w: 132, d: 75, color: "#95a994" }),
      make("plant", 90, 320, 0, { w: 42, d: 42, h: 85 }),
      make("lamp", 25, 319),
    ],
  },
  {
    name: "错位背靠背",
    description:
      "两张 120 × 60 cm 桌子分靠两面墙，座位横向错开 120 cm。彼此的屏幕不在视线内，椅背之间纵向相隔 98 cm。用收纳柜替代沙发。",
    descriptionJa:
      "向かい合う壁に120 × 60 cmの机を置き、座る位置を120 cmずらします。互いの画面は見えず、背もたれの間隔は98 cmです。ソファの代わりに収納棚を置きます。",
    source: "日本户型设计案例 · 错位双桌",
    url: "https://madori.keydrop.net/layout/6jo-futari-work/",
    furniture: () => [
      ...essentials(),
      ...study("A", 321, true),
      ...study("B", 201, false),
      make("rug", 295, 59, 0, { w: 162, d: 97, color: "#e5dbc8" }),
      make("rug", 187, 217, 0, { w: 159, d: 103, color: "#e5dbc8" }),
      make("bed", 470, 10, 0, { color: "#d2b89d" }),
      make("shelf", 353, 295, 180, { w: 116, d: 34, h: 88, name: "共用书柜" }),
      make("shelf", 100, 325, 180, { w: 94, d: 36, h: 78, name: "矮收纳柜" }),
      make("plant", 291, 11, 0, { w: 25, d: 25, h: 55 }),
      make("lamp", 24, 315),
    ],
  },
  {
    name: "对角独学",
    description:
      "一人靠入口，一人靠阳台，座位中心相距约 4.1 m。冰箱到柱子之间放下床和书桌后总共只剩约 8 cm，需先量床架外长和墙边净长。",
    descriptionJa:
      "入口とバルコニーの近くに席を分け、約4.1 mの距離を確保。冷蔵庫と柱の間にベッドと机を置くと余裕は約8 cmです。ベッドの外寸と壁際の長さをご確認ください。",
    source: "goodroom · 狭长 1K 实例",
    url: "https://www.goodrooms.jp/journal/?p=55811",
    furniture: () => [
      ...essentials(),
      ...study("A", 491, true),
      ...study("B", 107, false),
      make("rug", 230, 186, 0, { w: 172, d: 141, color: "#e6d4b6" }),
      make("bed", 289, 10, 90, { color: "#91aca3" }),
      make("sofa", 243, 263, 180, { w: 145, d: 69, color: "#c28463" }),
      make("lamp", 407, 288),
      make("plant", 18, 309),
      make("shelf", 74, 330, 180, { w: 28, d: 34, h: 96, name: "窄书柜" }),
    ],
  },
  {
    name: "学习与用餐",
    description:
      "两张 120 × 60 cm 书桌靠入口侧长墙。另一侧配 100 × 60 cm 餐桌和双人沙发，吃饭时不用收教材。床侧空间较紧，餐桌建议选易移动款。",
    descriptionJa:
      "入口側の長い壁に120 × 60 cmの机を2台並べ、反対側に100 × 60 cmの食卓と2人掛けソファを配置。教材を片づけずに食事ができます。ベッド脇が狭いため、動かしやすい食卓がおすすめです。",
    source: "a.flat · 12 畳餐客一体",
    url: "https://aflat.asia/coordinate/case-study/4005/index.html?liid=24222",
    furniture: () => [
      ...essentials(),
      ...study("A", 94, false),
      ...study("B", 220, false),
      make("rug", 91, 215, 0, { w: 250, d: 123, color: "#e5e3d6" }),
      make("bed", 470, 10, 0, { color: "#b2bba2" }),
      make("sofa", 294, 10, 0, {
        w: 140,
        d: 72,
        h: 80,
        name: "餐厅沙发",
        color: "#bd976e",
      }),
      make("dining", 300, 107, 0, { w: 100, d: 60, h: 65, color: "#b37b4d" }),
      make("shelf", 356, 296, 180, { w: 107, d: 34, h: 77, name: "共用书柜" }),
      make("lamp", 24, 315),
    ],
  },
];

function compactBedroom(projector) {
  const start = projector ? 94 : 60;
  return [
    ...essentials(),
    ...study("A", start, false),
    ...study("B", start + 124, false),
    make("bed", 470, 10, 0, { w: 140, color: "#98b5a9" }),
    make("sofa", 294, 10, 0, {
      w: 124,
      d: 72,
      h: 80,
      color: projector ? "#688694" : "#ba8866",
    }),
    make("rug", 289, 91, 0, { w: 153, d: 143, color: "#efe3ce" }),
    make("dining", 316, 112, 0, { name: "小茶几", w: 80, d: 44, h: 43 }),
    ...(projector
      ? []
      : [make("screen", 308, 287, 180), make("lamp", 442, 288)]),
  ];
}

export const compactIdeas = [
  {
    name: "窗边电视",
    description:
      "140 × 200 cm 床靠阳台，沙发和床之间空出 52 cm，一侧可上下床。两张书桌并排，移动电视架正对沙发，不用吊装。靠门的椅子要留意开门范围。",
    descriptionJa:
      "バルコニー側に140 × 200 cmのベッドを置き、ソファとの間を52 cm空けて片側から出入りします。机は横並び。テレビスタンドをソファの正面に置けば天井工事は不要です。入口側の椅子とドアの干渉に注意してください。",
    furniture: () => compactBedroom(false),
  },
  {
    name: "窗边投影",
    projection: { side: "south", mode: "down" },
    description:
      "140 × 200 cm 床靠阳台，床侧留 52 cm。沙发朝向书桌和短墙，约 80 英寸的幕布在右侧书桌前方落下。观影时右桌暂停使用，需确认能否吊装。",
    descriptionJa:
      "窓際の140 × 200 cmのベッド脇に52 cmの通路を確保。ソファは机と短い壁に向けます。約80インチのスクリーンを下ろすと右の机は使えません。天井への取り付け可否をご確認ください。",
    furniture: () => compactBedroom(true),
  },
];

export const balconyIdeas = [
  {
    name: "窗边横床",
    description:
      "床头朝阳台，床侧靠墙，厨房和床之间放冰箱与电视架。沙发靠 144 cm 短墙，电视中心偏左约 55 cm。中间不放茶几，靠墙的人上下床要从床尾绕。",
    descriptionJa:
      "枕元をバルコニーに向けてベッドを壁に寄せ、キッチンとの間に冷蔵庫とテレビスタンドを置きます。幅144 cmの壁沿いのソファから見てテレビは約55 cm左寄り。中央にテーブルは置かず、壁側の人は足元から出入りします。",
    furniture: () => [
      ...essentials(),
      ...study("A", 94, false),
      ...study("B", 220, false),
      make("bed", 410, 10, 90, { w: 160, color: "#95b3a9" }),
      make("sofa", 345, 257, 180, { w: 132, d: 76, h: 80, color: "#64838b" }),
      make("screen", 308, 14),
      make("rug", 304, 108, 0, { w: 173, d: 144, color: "#efe3ce" }),
      make("plant", 24, 313, 0, { w: 48, d: 48 }),
    ],
  },
  {
    name: "窗边分区",
    description:
      "床头靠长墙，床与沙发之间加窄柜，分开休息区和看电视的位置。电视居中，保留小桌。沙发宽 124 cm，床两侧较窄，主要从床尾上下。窄柜不能隔绝油烟。",
    descriptionJa:
      "枕元を長い壁に向け、ベッドとソファの間に薄型の棚を配置。テレビは正面で、小さなテーブルも置けます。幅124 cmのソファを使用し、ベッドは両側が狭いため足元から出入りします。棚では調理中の煙を防げません。",
    furniture: () => [
      ...essentials(),
      ...study("A", 60, false),
      ...study("B", 184, false),
      make("bed", 450, 10, 0, { w: 160, color: "#a2b79d" }),
      make("custom", 422, 10, 0, {
        name: "窄边柜",
        w: 24,
        d: 75,
        h: 96,
        color: "#bc996d",
      }),
      make("sofa", 294, 10, 0, { w: 124, d: 72, h: 80, color: "#ba8866" }),
      make("screen", 308, 287, 180),
      make("rug", 289, 91, 0, { w: 153, d: 143, color: "#efe3ce" }),
      make("dining", 316, 112, 0, { name: "小茶几", w: 80, d: 44, h: 43 }),
      make("lamp", 442, 288),
    ],
  },
];

export const projectionIdea = {
  name: "双人投影",
  projection: "down",
  description:
    "160 × 200 cm 床靠入口一侧，沙发正对两张书桌。约 80 英寸的幕布放下后遮住显示器，画面下沿比椅背高 10 cm。可从沙发左右座预览。需确认房间允许吊装。",
  descriptionJa:
    "入口側に160 × 200 cmのベッドを置き、机2台の正面にソファを配置します。約80インチのスクリーンを下ろすとモニターが隠れ、映像の下端は椅子の背より10 cm上になります。左右の席から見え方を確認できます。天井への取り付け可否をご確認ください。",
  furniture: () => [
    ...essentials(),
    ...study("A", 294, true, 15),
    ...study("B", 418, true, 15),
    make("shelf", 548, 11, 0, { w: 58, d: 32, h: 106, name: "共用书柜" }),
    make("bed", 104, 208, 90, { w: 160, color: "#a2b7ae" }),
    make("rug", 329, 151, 0, { w: 168, d: 132, color: "#eee0c9" }),
    make("sofa", 348, 267, 180, { w: 136, d: 66, h: 78, color: "#67818a" }),
    make("dining", 376, 207, 0, { w: 80, d: 30, h: 40, name: "窄茶几" }),
    make("side", 309, 284, 0, { w: 34, d: 36, h: 42 }),
    make("plant", 24, 313, 0, { w: 49, d: 49 }),
  ],
};

export const cinemaIdeas = [
  {
    name: "矮柜观影",
    description:
      "160 × 200 cm 床。保留并排书桌和沙发，原书柜位换成 110 × 35 cm 电视柜。餐桌缩到 80 × 50 cm，从桌右边绕到床尾。床与沙发之间只有 16 cm，不能走人。",
    descriptionJa:
      "160 × 200 cmのベッドと横並びの机、ソファを残して、本棚の位置に110 × 35 cmのテレビ台を置きます。食卓は80 × 50 cmで、右側からベッドの足元へ。ソファとベッドの隙間は16 cmで通れません。",
    furniture: () => [
      ...essentials(),
      ...study("A", 94, false),
      ...study("B", 220, false),
      make("rug", 91, 215, 0, { w: 250, d: 123, color: "#e5e3d6" }),
      make("bed", 450, 10, 0, { w: 160, color: "#b2bba2" }),
      make("sofa", 294, 10, 0, { w: 140, d: 72, h: 80, color: "#bd976e" }),
      make("dining", 297, 109, 0, { w: 80, d: 50, h: 62, name: "小餐桌" }),
      make("tv", 350, 298, 180, { w: 110, d: 35, h: 40 }),
      make("lamp", 24, 315),
    ],
  },
  {
    name: "移动电视",
    description:
      "160 × 200 cm 床靠入口，沙发靠 144 cm 短墙。两桌之间靠前放移动电视架，椅子离桌沿 15 cm。房间中央留空，放弃独立餐桌，电源线沿桌后走。",
    descriptionJa:
      "入口に160 × 200 cmのベッド、幅144 cmの壁にソファを配置。机の間の手前にテレビスタンドを置き、机と椅子の間を15 cm空けます。食卓を置かず中央に余白を確保。配線は机の裏に通します。",
    furniture: () => [
      ...essentials(),
      ...study("A", 294, true, 15),
      ...study("B", 487, true, 15),
      make("bed", 139, 208, 90, { w: 160, color: "#98aeb2" }),
      make("rug", 347, 150, 0, { w: 155, d: 142, color: "#ebe3d6" }),
      make("sofa", 348, 257, 180, { w: 136, d: 75, color: "#90a592" }),
      make("screen", 397, 77),
      make("plant", 88, 316, 0, { w: 44, d: 44 }),
      make("lamp", 24, 315),
    ],
  },
];

export function addIdea(data, idea) {
  let name = idea.name;
  for (let n = 2; data.plans.some((p) => p.name === name); n++)
    name = idea.name + " " + n;
  const plan = { name, id: uid(), items: idea.furniture() };
  if (idea.projection) plan.projection = idea.projection;
  return { ...data, active: plan.id, plans: [...data.plans, plan] };
}
