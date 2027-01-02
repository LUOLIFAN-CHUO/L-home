import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const url = process.argv[2] || pathToFileURL("dist/pages/index.html").href;
  await page.goto(url);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("l-home:v1")));
  await page.locator(".card").first().waitFor();
  assert.equal(await page.locator("html").getAttribute("lang"), "ja");
  assert.equal(await page.locator(".scheme span").textContent(), "プラン A");
  const original = await saved();
  const bed = page.locator('[data-id][aria-label="ダブルベッド"]');
  const box = await bed.boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 30, y + 40, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("l-home:v1")).plans[0].items.find(
        (item) => item.type === "bed",
      ).y > 7,
  );
  const moved = await saved();
  await button("切换到中文").click();
  await page.locator('[data-id][aria-label="双人床"]').waitFor();
  assert.deepEqual(await saved(), moved);
  await button("撤销").click();
  assert.deepEqual(await saved(), original);
  await button("日本語に切り替える").click();
  await button("設定を閉じる")
    .click({ timeout: 1000 })
    .catch(async () =>
      assert.equal(await page.locator(".inspector:visible").count(), 0),
    );
  await page.getByLabel("家具を検索").fill("ベッド");
  assert.equal(await page.locator(".card").count(), 2);
  await button("検索をクリア").click();
  await button("家具を作成").click();
  await page.getByLabel("名前", { exact: true }).fill("読書の机");
  await page.keyboard.press("Enter");
  await page.getByLabel("幅 (cm)").fill("128");
  await page.keyboard.press("Enter");
  await button("切换到中文").click();
  assert.equal(
    await page.getByLabel("名称", { exact: true }).inputValue(),
    "読書の机",
  );
  await page.reload();
  await button("日本語に切り替える").click();
  await page.reload();
  await page.locator('[data-id][aria-label="読書の机"]').waitFor();
  assert.equal((await saved()).plans[0].items.at(-1).w, 128);
  await button("2人の書斎").click();
  assert.equal(await page.locator(".ideas article").count(), 17);
  await button("ドレッサー付きを使う").click();
  await page.locator('canvas[aria-label="間取りの3Dプレビュー"]').waitFor();
  await button("カーテンを開く").click();
  await button("居室を拡大").click();
  await button("2D 配置").click();
  await button("バルコニーまで幅70 cmの通路があるか確認").click();
  await page
    .locator('[aria-label="バルコニーへの通路"] polyline')
    .first()
    .waitFor();
  const download = page.waitForEvent("download");
  await button("画像を保存").click();
  const image = await download;
  assert.equal(await image.failure(), null);
  assert.equal(image.suggestedFilename(), "わが家-ドレッサー付き-2D.png");
  assert.deepEqual(errors, []);
  console.log("日语界面、布局编辑、跨语言保存、3D 预览、通路和导出测试通过");
} finally {
  await browser.close();
}
