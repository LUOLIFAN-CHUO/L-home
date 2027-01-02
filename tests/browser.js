import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("dist/L-home.html").href);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const snapshot = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("l-home:v1")));
  await page.waitForSelector(".card");
  const start = await snapshot();
  const target = page.locator('[data-id][aria-label="双人床"]');
  const bounds = await target.boundingBox();
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    bounds.x + bounds.width / 2 - 30,
    bounds.y + bounds.height / 2 + 40,
    { steps: 6 },
  );
  await page.mouse.up();
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1")).plans[0].items.find(
        (o) => o.type === "bed",
      ).y > 7,
  );
  await click("撤销");
  assert.deepEqual((await snapshot()).plans, start.plans);
  await click("自定义家具");
  await page.getByLabel("宽 (cm)").fill("128");
  await page.keyboard.press("Enter");
  await page.keyboard.press("r");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1")).plans[0].items.at(-1).r ===
      90,
  );
  assert.equal((await snapshot()).plans[0].items.at(-1).w, 128);
  await page.reload();
  await page.waitForSelector(".card");
  assert.equal(await page.locator("[data-id]").count(), 13);
  for (const mode of ["2D 设计", "3D 预览"]) {
    await click(mode);
    if (mode.startsWith("3"))
      await page.waitForFunction(
        () => document.querySelector("canvas")?.width > 300,
      );
    const downloaded = page.waitForEvent("download");
    await click("导出图片");
    const file = await downloaded;
    assert.ok(file.suggestedFilename().endsWith(".png"));
    assert.equal(await file.failure(), null);
  }
  await click("双人学习");
  await click("使用窗边并排");
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("l-home:v1")).plans.length === 2,
  );
  const result = await snapshot();
  assert.equal(result.plans[0].items.length, 13);
  assert.equal(
    result.plans[1].items.filter((o) => o.type === "desk").length,
    2,
  );
  assert.equal(
    result.plans[1].items.filter((o) => o.type === "chair").length,
    2,
  );
  await click("双人学习");
  await click("使用双人投影");
  await click("沙发左座");
  await click("沙发右座");
  await click("收起幕布");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1")).plans.at(-1).projection ===
      "up",
  );
  await click("放下幕布");
  await click("全景");
  await click("2D 设计");
  await page.getByText("80 英寸幕布", { exact: false }).first().waitFor();
  assert.deepEqual((await snapshot()).plans.slice(0, 2), result.plans);
  await click("双人学习");
  await click("使用窗边电视");
  await click("3D 预览");
  await click("沙发左座");
  await click("双人学习");
  await click("使用窗边投影");
  await click("沙发右座");
  await click("收起幕布");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1")).plans.at(-1).projection
        .mode === "up",
  );
  assert.equal((await snapshot()).plans.at(-1).projection.side, "south");
  for (const name of ["中置床与双桌", "中置横床"]) {
    await click("双人学习");
    await click("使用" + name);
    await page.locator('[aria-label="阳台通道"] polyline').first().waitFor();
    await click("检查到阳台的 70 cm 通道");
    assert.equal(await page.locator('[aria-label="阳台通道"]').count(), 0);
  }
  await page.getByLabel("搜索家具").fill("床帘");
  await page.locator('[title="添加窗帘（隔断帘）"]').click();
  await click("拉开这段窗帘");
  await click("删除家具");
  await click("双人学习");
  await click("使用横床围帘");
  await click("3D 预览");
  await click("拉开窗帘");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1"))
        .plans.at(-1)
        .items.filter((f) => f.type === "curtain" && f.open).length === 3,
  );
  await click("合上窗帘");
  await click("2D 设计");
  await page.locator('[data-id][aria-label="床侧窗帘"]').click();
  await click("拉开这段窗帘");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1"))
        .plans.at(-1)
        .items.filter((f) => f.type === "curtain" && f.open).length === 1,
  );
  const previous = await snapshot();
  await click("双人学习");
  await click("使用窗帘分区");
  await click("主室特写");
  await click("拉开窗帘");
  await click("2D 设计");
  await click("检查到阳台的 70 cm 通道");
  await page.locator('[aria-label="阳台通道"] polyline').first().waitFor();
  assert.deepEqual((await snapshot()).plans.slice(0, -1), previous.plans);
  await click("双人学习");
  await click("使用梳妆台方案");
  await click("拉开窗帘");
  await click("2D 设计");
  await click("检查到阳台的 70 cm 通道");
  await page.locator('[aria-label="阳台通道"] polyline').first().waitFor();
  for (const name of ["梳妆凳", "梳妆台"]) {
    await page.locator('[data-id][aria-label="' + name + '"]').click();
    await click("删除家具");
  }
  for (const name of ["梳妆台", "梳妆凳"]) {
    await page.locator('[title="添加' + name + '"]').click();
    await click("关闭属性");
  }
  const home = await snapshot();
  await page.goto(pathToFileURL("dist/1LDK.html").href);
  await click("检查到阳台的 70 cm 通道");
  const route = page.locator('[aria-label="阳台通道"] polyline').first();
  await route.waitFor();
  await click("客厅并排双桌");
  await click("客卧分区双桌");
  await route.waitFor();
  await click("3D 预览");
  await page.locator(".stage canvas").waitFor();
  await click("2D 设计");
  await click("双人学习");
  await click("使用客厅并排双桌");
  await page.reload();
  await page.locator(".scheme").waitFor();
  assert.equal(
    await page.locator(".scheme span").innerText(),
    "客厅并排双桌 2",
  );
  assert.deepEqual(await snapshot(), home);
  await page.goto(pathToFileURL("dist/1K-long.html").href);
  const activeView = page.locator('nav [aria-pressed="true"]');
  await activeView.waitFor();
  assert.equal(await activeView.innerText(), "长桌");
  await click("开饭");
  assert.equal(await activeView.innerText(), "长桌");
  await click("收桌");
  await page.keyboard.press("5");
  await page.getByRole("button", { name: "收桌" }).waitFor();
  assert.equal(await activeView.innerText(), "坐下");
  await page.keyboard.press("w");
  await activeView.waitFor({ state: "detached" });
  await click("坐下");
  await click("收桌");
  assert.equal(await activeView.innerText(), "长桌");
  await page.keyboard.press("r");
  assert.equal(await activeView.innerText(), "门口");
  await page.goto(pathToFileURL("dist/1K-bed.html").href);
  await activeView.waitFor();
  assert.equal(await activeView.innerText(), "床侧");
  await click("阳台");
  await click("合上大帘");
  await click("床尾");
  await click("卷起画帘");
  await click("放下画帘");
  await click("床头");
  await click("拉开大帘");
  assert.equal(await activeView.innerText(), "床头");
  await click("挂画");
  await click("合上窗侧帘");
  assert.equal(await activeView.innerText(), "挂画");
  await click("吧台");
  await click("坐下");
  await page.keyboard.press("ArrowRight");
  assert.equal(await activeView.innerText(), "坐下");
  await page.keyboard.press("w");
  await activeView.waitFor({ state: "detached" });
  await page.keyboard.press("9");
  assert.equal(await activeView.innerText(), "躺下");
  await click("合上大帘");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await activeView.innerText(), "躺下");
  await page.keyboard.press("w");
  await activeView.waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  console.log("浏览器测试通过");
} finally {
  await browser.close();
}
