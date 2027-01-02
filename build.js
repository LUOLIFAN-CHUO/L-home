import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createServer } from "node:http";
const walkPages = new Map([
  ["/1K-bar.html", ["bar", "双人吧台"]],
  ["/1K-dinner.html", ["dinner", "双人方桌"]],
  ["/1K-long.html", ["long", "双人长桌"]],
  ["/1K-bed.html", ["bed", "双侧床帘"]],
]);
async function bundle(path = "/") {
  const rest = path === "/1K-rest.html" || path === "/1K-free.html";
  const walk = walkPages.has(path);
  const ldk = path === "/1LDK.html";
  const measured = path === "/1K-measured.html" || path === "/1K-swap.html";
  const {
    outputFiles: [js],
  } = await build({
    entryPoints: [
      rest
        ? "src/walk/restView.js"
        : walk
          ? "src/walk/main.jsx"
          : "src/main.jsx",
    ],
    bundle: true,
    jsx: "automatic",
    minify: true,
    write: false,
    define: {
      "globalThis.L_HOME_LDK": String(ldk),
      "globalThis.L_HOME_MEASURED": String(measured),
      "process.env.NODE_ENV": '"production"',
    },
  });
  const css = readFileSync(
    rest ? "src/walk/rest.css" : walk ? "src/walk/style.css" : "src/style.css",
    "utf8",
  );
  const page = (plan, title, lang = "zh-CN") =>
    `<!doctype html><html lang="${lang}" data-plan="${plan}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>L-home · ${title}</title><style>${css}</style></head><body><div id="root"></div><script>${js.text.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;

  mkdirSync("dist", { recursive: true });
  function withPrint(html) {
    const art = readFileSync("src/walk/bears.png", "base64");
    return html.replace(
      "<body>",
      `<body><img hidden id="print" alt="" src="data:image/png;base64,${art}">`,
    );
  }
  if (rest) {
    const html = withPrint(page("rest", "1.2 米床 · 躺姿对比"));
    const free = withPrint(page("free", "1.2 米床 · 自由走动"));
    writeFileSync("dist/1K-rest.html", html);
    writeFileSync("dist/1K-free.html", free);
    return path === "/1K-free.html" ? free : html;
  }
  if (walk) {
    let selected;
    for (const [url, [plan, title]] of walkPages) {
      let html = page(plan, "窗帘分区 2 · " + title);
      if (plan === "bed") html = withPrint(html);
      writeFileSync("dist" + url, html);
      if (path === url) selected = html;
    }
    return selected;
  }
  if (measured) {
    const html = page("measured", "1K 实测版");
    writeFileSync("dist/1K-measured.html", html);
    const swap = page("swap", "1K 沙发与双桌换位");
    writeFileSync("dist/1K-swap.html", swap);
    return path === "/1K-swap.html" ? swap : html;
  }
  if (ldk) {
    const html = page("ldk", "1LDK 双人双桌");
    writeFileSync("dist/1LDK.html", html);
    return html;
  }
  const html = page("home", "家具布局");
  writeFileSync("dist/L-home.html", html);
  writeFileSync("dist/vanity.html", page("vanity", "梳妆台方案"));
  // Only this self-contained page is published. Keep local files out of Pages.
  mkdirSync("dist/pages", { recursive: true });
  writeFileSync("dist/pages/index.html", page("home", "家具レイアウト", "ja"));
  return html;
}
await Promise.all([
  bundle(),
  bundle("/1K-bar.html"),
  bundle("/1K-rest.html"),
  bundle("/1LDK.html"),
  bundle("/1K-measured.html"),
]);
if (process.argv.includes("--serve")) {
  createServer(async (req, res) => {
    try {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      const html = await bundle(req.url.split("?")[0]);
      res.end(
        req.url === "/vanity.html" ? readFileSync("dist/vanity.html") : html,
      );
    } catch (e) {
      res.writeHead(500).end(e.message);
    }
  }).listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));
}
