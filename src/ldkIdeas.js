import { make } from "./layout.js";

function diningArea() {
  return [
    make("fridge", 10, 79, 270),
    make("dining", 10, 237, 0, { w: 75, d: 60 }),
    ...[185, 313].map((y) =>
      make("stool", 32, y, 0, {
        w: 36,
        d: 36,
        name: "餐凳",
        color: "#ba815f",
      }),
    ),
  ];
}

function workstation(letter, y, bedroom = false) {
  const w = bedroom ? 110 : 120;
  return [
    make("desk", bedroom ? 480 : 10, y, bedroom ? 90 : 270, {
      w,
      name: "书桌 " + letter,
      color: letter === "A" ? "#ce9965" : "#d9b181",
    }),
    make("chair", bedroom ? 410 : 90, y + (w - 50) / 2, bedroom ? 270 : 90, {
      w: 50,
      d: 50,
      name: "学习椅 " + letter,
      color: letter === "A" ? "#3c625b" : "#995f47",
    }),
  ];
}

export const ldkIdeas = [
  {
    name: "客厅并排双桌",
    description:
      "两张 120 × 60 cm 书桌沿客厅左墙排开，桌间留 5 cm。卧室放 160 × 200 cm 双人床，衣柜前约 110 cm。晚睡的人可以在客厅工作。",
    descriptionJa:
      "LDKの左壁に120 × 60 cmの机を5 cm間隔で並べます。寝室は160 × 200 cmのベッドを置いても収納前に約110 cm残ります。",
    furniture: () => [
      ...diningArea(),
      make("rug", 27, 366, 0, { w: 175, d: 148, color: "#e9e0cd" }),
      make("sofa", 10, 370, 270, { w: 140, d: 78 }),
      make("table", 122, 410, 0, { w: 60, d: 60 }),
      ...workstation("A", 523),
      ...workstation("B", 648),
      make("bed", 341, 540, 90, { w: 160, color: "#94b2b1" }),
      make("side", 497, 708),
      make("plant", 472, 763, 0, { w: 40, d: 40, h: 105 }),
    ],
  },
  {
    name: "客卧分区双桌",
    description:
      "客厅用 120 × 60 cm 书桌，卧室窗边用 110 × 60 cm 书桌。床缩至 140 × 200 cm，靠窗一侧紧邻书桌，需从床尾或衣柜侧上下床。客厅增加移动电视。",
    descriptionJa:
      "机はLDKに120 × 60 cm、寝室の窓際に110 × 60 cm。ベッドは140 × 200 cmで、窓側に机があるため足元か収納側から乗り降りします。LDKには移動式テレビを置きます。",
    furniture: () => [
      ...diningArea(),
      make("plant", 15, 366, 0, { w: 46, d: 46 }),
      make("rug", 32, 437, 0, { w: 190, d: 182, color: "#efe4cf" }),
      make("sofa", 10, 443, 270, { w: 170, d: 82, color: "#84a299" }),
      make("screen", 221, 480, 90),
      ...workstation("A", 648),
      ...workstation("B", 661, true),
      make("bed", 341, 512, 90, { w: 140, color: "#caab8a" }),
    ],
  },
];
