// npm run build && npm test. Uses an isolated browser profile and synthetic data.
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const path = require("node:path");
async function run() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
  });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  page.on("dialog", (dialog) => {
    if (dialog.type() === "alert") errors.push(dialog.message());
    dialog.accept();
  });
  page.setDefaultTimeout(4400);
  const url = pathToFileURL(path.join(__dirname, "../index.html")).href;
  const button = (name, scope = page) =>
    scope.getByRole("button", { name, exact: true });
  const click = (name, scope) => button(name, scope).first().click();
  const nav = async (id) => {
    await page.goto(url + "#" + id);
    await page.waitForSelector(id === "home" ? ".hero" : ".pageTitle");
  };
  const dialog = page.locator("dialog[open]");
  const data = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("myos-personal-1")));
  try {
    await page.goto(url);
    await page.waitForSelector(".hero");
    await page.getByTitle("调整工作台布局").click();
    await page.getByTitle("后移", { exact: true }).first().click();
    await click("完成");
    assert.deepEqual((await data()).layout, [1, 0, 2, 3]);
    await page.getByTitle("到期提醒").click();
    await dialog.locator(".results button").first().waitFor();
    await page.keyboard.press("Escape");
    await click("和小星互动");
    await click("摸摸小星");
    await page.keyboard.press("Escape");
    await click("开始专注");
    await click("5 分钟");
    await click("开始计时");
    await click("暂停");
    await click("继续");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator(".live").waitFor();
    await page.locator("header .live").click();
    await click("重置");
    await page.keyboard.press("Escape");
    assert.equal((await data()).timer, null);
    console.log("✓ desktop, arrangement, assistant pet and focus");
    await click("快速创建");
    await click("新建商机");
    await dialog.getByLabel("商机名称").fill("测试单");
    await dialog.getByLabel("客户").fill("测试客户");
    await dialog.locator("textarea").fill("接口开发");
    await dialog.getByLabel("开发人天").fill("12");
    await click("保存商机");
    await page.getByTitle("接单中心", { exact: true }).click();
    const card = page.locator(".card").filter({ hasText: "测试单" });
    await click("报价单", card);
    await dialog.getByText("¥16,560").waitFor();
    const download = page.waitForEvent("download");
    await click("文本");
    assert.match((await download).suggestedFilename(), /测试单/);
    await click("关闭", dialog);
    await click("需求分析", card);
    await click("发送");
    await page.getByText(/确认接口文档/).waitFor();
    await nav("deal");
    await click("转项目", card);
    await click("收款", card);
    await dialog.getByLabel("金额（元）").fill("3000");
    await click("保存账单");
    await card.getByText(/3,000/).waitFor();
    await click("任务", card);
    await dialog.getByLabel("任务名称").fill("沟通确认");
    await click("保存任务");
    await nav("task");
    await click(
      "完成任务",
      page.locator(".taskrow").filter({ hasText: "沟通确认" }),
    );
    let db = await data();
    assert(db.task[0].done);
    assert.equal(db.bill[0].amount, 3000);
    assert.equal(db.task[0].project, db.bill[0].project);
    assert.equal(db.deal[0].project, db.project[0].id);
    assert.equal(db.project[0].budget, 16560);
    console.log("✓ quote, lead, project, ledger, tasks and local assistant");
    await nav("note");
    await click("新建笔记");
    await dialog.getByLabel("笔记名称").fill("原创笔记");
    await dialog.locator("textarea").fill("hello 🌎");
    await click("保存笔记");
    await page.keyboard.press("Control+k");
    await dialog.locator("input").fill("hello");
    await dialog.locator(".results button").first().click();
    await dialog.locator("textarea").fill("world");
    await click("保存笔记");
    await page.reload();
    await page.getByText("world", { exact: true }).waitFor();
    await nav("tool");
    await page.locator("textarea").first().fill('{"test":true}');
    await click("格式化");
    assert.equal(
      JSON.parse(await page.locator("textarea").nth(1).inputValue()).test,
      true,
    );
    await nav("settings");
    await page
      .getByLabel("完整接口地址")
      .fill("https://mock.invalid/chat/completions");
    await page.getByLabel("模型名称").fill("synthetic-model");
    await page.getByLabel(/API Key/).fill("dummy-key");
    await click("保存设置");
    let sent;
    await page.route("https://mock.invalid/**", async (route) => {
      const req = route.request();
      sent = { body: req.postDataJSON(), header: req.headers().authorization };
      await route.fulfill({
        headers: { "Access-Control-Allow-Origin": "*" },
        json: { choices: [{ message: { content: "模拟响应" } }] },
      });
    });
    await nav("ai");
    await click("在线 AI");
    await page.getByLabel("输入内容").fill("测试输入");
    await click("发送");
    await page.getByText("模拟响应").waitFor();
    assert.deepEqual(sent.body, {
      model: "synthetic-model",
      messages: [{ role: "user", content: "测试输入" }],
    });
    assert.equal(sent.header, "Bearer dummy-key");
    assert(!JSON.stringify(await data()).includes("dummy-key"));
    await nav("settings");
    console.log("✓ mocked AI request, session key excluded from localStorage");
    const file = page.waitForEvent("download");
    await click("导出备份");
    const backup = await (await file).path();
    assert(
      !/dummy-key|mock.invalid/.test(
        require("node:fs").readFileSync(backup, "utf8"),
      ),
    );
    await page.getByText(/清除示例/).click();
    assert.equal((await data()).note.length, 1);
    await click("重置为空白");
    await page.locator(".hero").waitFor();
    assert.equal((await data()).task.length, 0);
    await nav("settings");
    await page.locator("#file").setInputFiles(backup);
    await page.locator(".hero").waitFor();
    db = await data();
    assert.equal(db.note[0].body, "world");
    assert.equal(db.bill[0].amount, 3000);
    console.log("✓ notes, global search, converters, backup and restore");
    await page.setViewportSize({ width: 375, height: 812 });
    for (const id of [
      "ai",
      "task",
      "project",
      "deal",
      "bill",
      "note",
      "idea",
      "rpg",
      "tool",
      "asset",
      "settings",
      "home",
    ]) {
      await nav(id);
      await page.waitForTimeout(110);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.equal(
        overflow,
        0,
        "horizontal overflow on " + id + " " + overflow,
      );
    }
    await click("打开导航");
    await page.getByTitle("灵感库", { exact: true }).click();
    await click("新建灵感");
    await dialog.getByLabel("灵感名称").fill("移动测试");
    await click("保存灵感");
    assert.equal((await data()).idea[0].title, "移动测试");
    assert.deepEqual(errors, []);
    console.log("✓ all routes at 375px, mobile navigation and new idea");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
