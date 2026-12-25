import React, { useRef, useEffect, useState } from "react";
import {
  Settings,
  Download,
  Upload,
  Trash2,
  Check,
  Copy,
  Sparkles,
  Send,
  Code2,
  BookOpen,
  Bot,
  Plus,
  Globe,
  Database,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  useOS,
  blank,
  seed,
  month,
  today,
  earnings,
  money,
  byId,
  prompts,
  createTypes,
  download,
  dueToday,
  minutes,
  sum,
} from "./model";
import { Title } from "./Workspace";
import { Block } from "./Dashboard";

function checkData(d) {
  const str = (x) => typeof x === "string",
    num = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0;
  const day = (v) =>
    str(v) && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v));
  const p = d?.profile;
  if (
    !Array.isArray(d?.layout) ||
    d.layout.slice().sort().join() !== "0,1,2,3" ||
    !d.layout.every(Number.isInteger)
  )
    return false;
  if (
    d?.version !== 1 ||
    !p ||
    !str(p.name) ||
    !/^#[0-9a-f]{6}$/i.test(p.accent) ||
    !num(p.focus) ||
    p.focus < 1 ||
    p.focus > 180 ||
    !str(p.model) ||
    !str(p.endpoint) ||
    !Array.isArray(p.templates) ||
    !p.templates.every(str)
  )
    return false;
  const tests = {
    task: (v) =>
      str(v.priority) &&
      str(v.time) &&
      str(v.project) &&
      (!v.done || day(v.done)),
    project: (v) =>
      num(v.budget) &&
      num(v.progress) &&
      v.progress <= 100 &&
      Number.isInteger(v.logo) &&
      v.logo >= 0 &&
      v.logo < 8 &&
      str(v.client) &&
      day(v.start),
    bill: (v) =>
      ["收入", "支出"].includes(v.kind) && num(v.amount) && str(v.project),
    deal: (v) =>
      str(v.client) &&
      num(v.days) &&
      num(v.rate) &&
      num(v.reserve) &&
      str(v.project),
    idea: (v) => str(v.tag),
    note: (v) => str(v.tag),
    asset: (v) => str(v.url) && str(v.kind) && num(v.amount),
    focus: (v) => num(v.minutes),
  };
  return Object.keys(tests).every(
    (k) =>
      Array.isArray(d[k]) &&
      d[k].every(
        (n) =>
          n &&
          str(n.id) &&
          day(n.date) &&
          (k === "focus" || str(n.title)) &&
          (k === "bill" || k === "focus" || str(n.body)) &&
          tests[k](n),
      ) &&
      new Set(d[k].map((n) => n.id)).size === d[k].length,
  );
}
const trustedEndpoint = (v) => {
  try {
    const u = new URL(v);
    return (
      u.protocol === "https:" ||
      (u.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname))
    );
  } catch {
    return false;
  }
};
export function Preferences() {
  const { db, save, apiKey, setApiKey, setChat, setDraft, go } = useOS();
  const [p, set] = useState(db.profile),
    [key, keep] = useState(apiKey);
  const change = (k, v) => set((prev) => ({ ...prev, [k]: v }));
  const inp = (k, label, props = {}) => (
    <label>
      {label}
      <input
        value={p[k]}
        onChange={(e) => change(k, e.target.value)}
        {...props}
      />
    </label>
  );
  function submit(e) {
    e.preventDefault();
    if (!p.name.trim()) return alert("请输入昵称");
    if (p.endpoint && !trustedEndpoint(p.endpoint))
      return alert("仅支持 HTTPS 或本机地址");
    save(
      { profile: { ...p, focus: +p.focus, name: p.name.trim() } },
      "设置已保存",
    );
    setApiKey(key.trim());
  }
  function replace(next, msg) {
    if (!confirm(msg)) return;
    if (save({ ...next, timer: null }, "数据已更新")) {
      setChat([]);
      setDraft("");
      setApiKey("");
      go("home");
    }
  }
  function clear() {
    const patch = { ...db };
    for (const k of [...createTypes, "focus"])
      patch[k] = db[k].filter((n) => !n.sample);
    for (const k of ["task", "bill", "deal"])
      patch[k] = patch[k].map((n) =>
        n.project && !byId(patch.project, n.project)
          ? { ...n, project: "" }
          : n,
      );
    if (confirm("只移除未修改的示例数据，保留个人内容？"))
      save(patch, "示例已清除");
  }
  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!checkData(data)) throw Error();
      data.profile.endpoint = "";
      data.profile.model = "";
      replace(
        data,
        "导入将替换当前工作区并停止计时，AI 接口需重新配置。继续？",
      );
    } catch {
      alert("备份文件无效，请选择 MyOS 导出的 JSON 文件。");
    }
  }
  const count = [...createTypes, "focus"].reduce(
    (v, k) => v + db[k].filter((n) => n.sample).length,
    0,
  );
  return (
    <div className="stack">
      <Title k="settings" sub="个性化外观，管理本地数据和可选的模型连接。" />
      <form onSubmit={submit} className="stack">
        <Block icon={SlidersHorizontal} title="工作空间">
          <div className="fields">
            <div className="pair">
              {inp("name", "昵称", { required: true, maxLength: 8 })}
              {inp("focus", "默认专注时长（分钟）", {
                required: true,
                min: 1,
                max: 180,
                type: "number",
              })}
            </div>
            <div className="actions">
              强调色
              {["#967aff", "#558cff", "#1bb69a", "#ee659d", "#e37c45"].map(
                (c) => (
                  <button
                    type="button"
                    aria-label={c}
                    key={c}
                    style={{ background: c }}
                    className="swatch"
                    onClick={() => change("accent", c)}
                  >
                    {p.accent === c && <Check />}
                  </button>
                ),
              )}
            </div>
            <label className="line">
              <input
                type="checkbox"
                checked={p.motion}
                onChange={(e) => change("motion", e.target.checked)}
              />
              开启界面动画
            </label>
          </div>
        </Block>
        <Block icon={Sparkles} title="在线 AI（可选）">
          <div className="fields">
            <p>
              支持 Chat Completions
              兼容接口。只会将本次提交的输入发送到指定地址，浏览器需能直接访问该接口。请使用可信地址和低额度密钥。
            </p>
            {inp("endpoint", "完整接口地址", {
              placeholder: "https://…/v1/chat/completions",
              type: "url",
              onChange: (e) => {
                change("endpoint", e.target.value);
                keep("");
              },
            })}
            <div className="pair">
              {inp("model", "模型名称", { placeholder: "服务商提供的模型 ID" })}
              <label>
                API Key（仅本次打开有效）
                <input
                  type="password"
                  autoComplete="off"
                  value={key}
                  onChange={(e) => keep(e.target.value)}
                />
              </label>
            </div>
          </div>
        </Block>
        <div>
          <button className="primary">
            <Check />
            保存设置
          </button>
        </div>
      </form>
      <Block title="备份与恢复" icon={Database}>
        <p>
          数据保存在当前浏览器。更换设备或清理缓存前请导出
          JSON。备份不含密钥、模型地址、对话和正在运行的计时。
        </p>
        <div className="actions space">
          <button
            onClick={() =>
              download(
                JSON.stringify(
                  {
                    ...db,
                    timer: null,
                    profile: { ...db.profile, endpoint: "", model: "" },
                  },
                  null,
                  2,
                ),
                "MyOS-" + today() + ".json",
                "application/json",
              )
            }
          >
            <Download />
            导出备份
          </button>
          <button onClick={() => document.getElementById("file").click()}>
            <Upload />
            导入备份
          </button>
          <input
            id="file"
            hidden
            type="file"
            accept=".json"
            onChange={restore}
          />
          {count > 0 && <button onClick={clear}>清除示例（{count}）</button>}
          <button
            onClick={() =>
              replace(seed(), "会覆盖全部个人数据并停止计时，恢复初始示例？")
            }
          >
            恢复示例
          </button>
          <button
            className="danger"
            onClick={() =>
              replace(blank(), "清空所有数据并重置设置？请先导出备份。")
            }
          >
            <Trash2 />
            重置为空白
          </button>
        </div>
      </Block>
    </div>
  );
}
function localAnswer(db, text) {
  const tasks = dueToday(db).filter((t) => !t.done),
    done = db.task.filter((t) => t.done === today());
  if (/需求|人天|报价|交付清单/.test(text)) {
    const tips = [
      [
        "视频|摄像|图像|视觉",
        "先获取实际素材，确认分辨率、并发量和效果验收方式。",
      ],
      [
        "模型|AI|智能",
        "用真实样本跑通小规模验证，确认单次调用成本和响应时间。",
      ],
      ["支付|收款", "覆盖付款成功、重复通知与退款场景。"],
      [
        "账号|管理|权限",
        "逐类列出用户角色，逐项确认能查看和能修改的数据范围。",
      ],
      ["接口|对接", "确认接口文档、联调账号和可用时间。"],
      [
        "小程序|网站|移动端",
        "确定目标设备和核心页面，先用可点击原型确认流程。",
      ],
    ]
      .filter(([r]) => RegExp(r).test(text))
      .map(([_, s]) => "• " + s);
    return [
      "需求初筛（本地关键词规则）",
      ...tips,
      "• 先列出第一版必须交付的功能、明确排除项和验收负责人。",
      "• 报价按人天 × 单价 × (1 + 预留比例) 取整，第三方使用费另列。",
      "可到接单中心创建商机并调整报价。",
    ].join("\n");
  }
  if (/本月|收支|财务|收入/.test(text))
    return (
      "本月到账 " +
      money(earnings(db, month())) +
      "，支出 " +
      money(earnings(db, month(), "支出")) +
      "，结余 " +
      money(earnings(db, month()) - earnings(db, month(), "支出")) +
      "。"
    );
  if (/总结|复盘|工作|任务|日程|待办|安排/.test(text)) {
    const ranked = tasks.sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        "高中低".indexOf(a.priority) - "高中低".indexOf(b.priority) ||
        a.time.localeCompare(b.time),
    );
    return (
      "今天已完成 " +
      done.length +
      " 项，专注 " +
      minutes(
        sum(
          db.focus.filter((f) => f.date === today()),
          "minutes",
        ),
      ) +
      "。\n" +
      (done.length
        ? "已完成：" + done.map((t) => t.title).join("、") + "\n"
        : "") +
      (ranked.length
        ? "建议按截止日期和优先级处理：\n" +
          ranked
            .map(
              (t, i) =>
                i +
                1 +
                ". " +
                (t.date < today() ? "逾期 " : t.time + " ") +
                t.title,
            )
            .join("\n")
        : "已没有待处理的今日任务。")
    );
  }
  const hits = db.note.filter((n) =>
    (n.title + n.tag + n.body).toLowerCase().includes(text.toLowerCase()),
  );
  return hits.length
    ? hits.map((n) => n.title + "\n" + n.body).join("\n\n")
    : "本地助手支持查询任务、收支、按关键词查笔记和需求初筛。自由问答请先到系统设置连接在线模型。";
}
export function Assistant() {
  const { db, draft, setDraft, apiKey, chat, setChat, edit, go, save } =
    useOS();
  const { model, endpoint, templates } = db.profile;
  const [online, setOnline] = useState(false),
    [busy, setBusy] = useState(false);
  const bottom = useRef();
  useEffect(() => {
    if (chat.length) bottom.current?.scrollIntoView({ block: "nearest" });
  }, [chat]);
  async function send(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    let output;
    if (online) {
      if (!trustedEndpoint(endpoint) || !model)
        return alert("请先配置接口和模型名称");
      setBusy(true);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(60000),
          headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { Authorization: "Bearer " + apiKey } : {}),
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: text }],
          }),
        });
        if (!res.ok) throw Error("HTTP " + res.status);
        output = (await res.json()).choices?.[0]?.message?.content;
        if (!output || typeof output !== "string") throw Error("未返回文本");
      } catch (err) {
        alert("请求失败，请检查接口和跨域设置。" + err.message);
        return;
      } finally {
        setBusy(false);
      }
    } else output = localAnswer(db, text);
    setChat((prev) => [...prev, { text, output, online }]);
    setDraft("");
  }
  return (
    <div className="stack">
      <Title
        k="ai"
        sub="本地模式使用规则与个人数据。在线模式每次仅发送输入框内容。"
      >
        <button className="secondary push" onClick={() => go("settings")}>
          <Settings />
          配置接口
        </button>
      </Title>
      <div className="twocol ai">
        <div className="panel">
          <div className="actions">
            <button
              className={!online ? "active" : ""}
              onClick={() => setOnline(false)}
            >
              本地助手
            </button>
            <button
              className={online ? "active" : ""}
              onClick={() =>
                endpoint && model ? setOnline(true) : go("settings")
              }
            >
              在线 AI
            </button>
            <button
              title="清除记录"
              disabled={busy}
              className="push"
              onClick={() => setChat([])}
            >
              <Trash2 />
            </button>
          </div>
          <div className="conversation">
            {!chat.length && (
              <div className="center intro">
                <Bot />
                <h2>你好，{db.profile.name}</h2>
                <p>
                  {online
                    ? "已选择 " + model
                    : "试试下面的问题，或输入笔记关键词。"}
                </p>
                {!online && (
                  <div className="actions">
                    {["安排今日任务", "本月收支", "今日工作复盘"].map((t) => (
                      <button key={t} onClick={() => setDraft(t)}>
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {chat.map(({ text, output, online }, i) => (
              <div key={i}>
                <div className="bubble">{text}</div>
                <small>{online ? "在线 AI" : "本地助手"}</small>
                <p>{output}</p>
                <button
                  className="subtle"
                  onClick={() =>
                    edit("note", {
                      title: text.slice(0, 40),
                      tag: "助手",
                      body: output,
                    })
                  }
                >
                  <BookOpen />
                  存为笔记
                </button>
              </div>
            ))}
            <div ref={bottom} />
          </div>
          <form onSubmit={send}>
            <textarea
              aria-label="输入内容"
              rows={4}
              value={draft}
              disabled={busy}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send(e);
              }}
              placeholder="输入内容，Ctrl + Enter 发送…"
            />
            <div className="line space">
              <small>
                {online ? new URL(endpoint).host : "数据仅在本机处理"}
              </small>
              <button className="primary push" disabled={busy || !draft.trim()}>
                <Send />
                {busy ? "生成中…" : "发送"}
              </button>
            </div>
          </form>
        </div>
        <Block title="提示词库" icon={Sparkles}>
          <p>选择模板填入输入框，可补充材料后发送给在线模型。</p>
          {[...templates, ...prompts].map((t, i) => (
            <div className="line prompt" key={i}>
              <button disabled={busy} onClick={() => setDraft(t + "\n")}>
                {t}
              </button>
              {i < templates.length && (
                <button
                  className="icon"
                  onClick={() =>
                    save({
                      profile: {
                        ...db.profile,
                        templates: templates.filter((_, j) => i !== j),
                      },
                    })
                  }
                >
                  <X />
                </button>
              )}
            </div>
          ))}
          <button
            disabled={!draft.trim()}
            className="secondary space"
            onClick={() =>
              save(
                {
                  profile: {
                    ...db.profile,
                    templates: [draft.trim(), ...templates],
                  },
                },
                "提示词已保存",
              )
            }
          >
            <Plus />
            保存输入为模板
          </button>
        </Block>
      </div>
    </div>
  );
}
const tools = {
  JSON: {
    格式化: (t) => JSON.stringify(JSON.parse(t), null, 2),
    压缩: (t) => JSON.stringify(JSON.parse(t)),
  },
  Base64: {
    编码: (t) =>
      btoa(
        Array.from(new TextEncoder().encode(t), (n) =>
          String.fromCharCode(n),
        ).join(""),
      ),
    解码: (t) =>
      new TextDecoder("utf-8", { fatal: true }).decode(
        Uint8Array.from(atob(t), (c) => c.charCodeAt(0)),
      ),
  },
  URL: { 编码: encodeURIComponent, 解码: decodeURIComponent },
  时间戳: {
    转为本地时间: (t) => {
      if (!/^(\d{10}|\d{13})$/.test(t.trim()))
        throw Error("请输入 10 位秒或 13 位毫秒时间戳");
      return new Date(
        t.trim().length === 10 ? Number(t) * 1000 : Number(t),
      ).toLocaleString();
    },
    转为毫秒: (t) => {
      const n = Date.parse(t);
      if (isNaN(n)) throw Error("请输入日期，例如 2026-12-25T12:00:00");
      return String(n);
    },
    当前时间戳: () => String(Date.now()),
  },
  文本: {
    行去重: (t) => [...new Set(t.split("\n"))].join("\n"),
    去空行: (t) =>
      t
        .split("\n")
        .filter((s) => s.trim())
        .join("\n"),
    字数统计: (t) =>
      "字符 " +
      Array.from(t).length +
      " · 非空白 " +
      Array.from(t.replace(/\s/g, "")).length +
      " · 行数 " +
      (t ? t.split("\n").length : 0),
  },
};
export function Tools() {
  const { notify } = useOS(),
    [tool, pick] = useState("JSON"),
    [text, set] = useState(""),
    [output, result] = useState("");
  const [url, target] = useState(""),
    [method, change] = useState("GET"),
    [body, update] = useState(""),
    [response, show] = useState(""),
    [busy, wait] = useState(false);
  async function request() {
    if (!/^https?:\/\//i.test(url))
      return show("请输入完整 HTTP 或 HTTPS 地址");
    wait(true);
    try {
      const r = await fetch(url, {
        method,
        credentials: "omit",
        signal: AbortSignal.timeout(20000),
        ...(method === "POST"
          ? { body, headers: { "Content-Type": "application/json" } }
          : {}),
      });
      show("HTTP " + r.status + "\n" + (await r.text()).slice(0, 100000));
    } catch (e) {
      show(e.message + " · 请检查网络与服务端跨域设置");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="stack">
      <Title k="tool" sub="常用格式转换在浏览器内完成。" />
      <Block icon={Code2} title="转换工具">
        <div className="actions">
          {Object.keys(tools).map((t) => (
            <button
              key={t}
              className={tool === t ? "active" : ""}
              onClick={() => {
                pick(t);
                result("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="pair space">
          <textarea
            rows={10}
            value={text}
            onChange={(e) => set(e.target.value)}
            placeholder="输入原文"
          />
          <textarea rows={10} readOnly value={output} placeholder="处理结果" />
        </div>
        <div className="actions space">
          {Object.entries(tools[tool]).map(([name, fn]) => (
            <button
              key={name}
              className="primary"
              onClick={() => {
                try {
                  result(fn(text));
                } catch (e) {
                  result("无法转换 · " + e.message);
                }
              }}
            >
              {name}
            </button>
          ))}
          <button
            onClick={() => {
              set(output);
              result(text);
            }}
          >
            交换
          </button>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(output);
                notify("已复制");
              } catch {
                notify("请手动复制结果");
              }
            }}
          >
            <Copy />
            复制
          </button>
        </div>
      </Block>
      <Block icon={Globe} title="HTTP 调试">
        <div className="fields">
          <div className="line">
            <select
              aria-label="请求方法"
              className="mini"
              value={method}
              onChange={(e) => change(e.target.value)}
            >
              <option>GET</option>
              <option>POST</option>
            </select>
            <input
              type="url"
              value={url}
              onChange={(e) => target(e.target.value)}
              placeholder="https://…"
            />
            <button className="primary" disabled={busy} onClick={request}>
              {busy ? "请求中" : "发送"}
            </button>
          </div>
          {method === "POST" && (
            <textarea
              placeholder="JSON 请求体"
              value={body}
              onChange={(e) => update(e.target.value)}
            />
          )}
          <small>
            仅调试获授权的接口。请求受浏览器跨域限制，响应最多展示 10 万字符。
          </small>
          {response && <textarea readOnly value={response} rows={6} />}
        </div>
      </Block>
    </div>
  );
}
