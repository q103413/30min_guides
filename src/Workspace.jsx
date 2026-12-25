import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Star,
  Pencil,
  Printer,
  ArrowRight,
  Check,
  ClipboardList,
  Download,
  Wallet,
  FileText,
  Lightbulb,
  Sparkles,
  Trophy,
  Timer,
  Zap,
  Shield,
} from "lucide-react";
import {
  useOS,
  today,
  date,
  month,
  minutes,
  colors,
  byId,
  money,
  fmt,
  xp,
  level,
  navigation,
  names,
  uid,
  logos,
  cost,
  download,
  sum,
  prompts,
} from "./model";
import { Block, Trend, TaskRow, ProjectIcon, Progress } from "./Dashboard";
import { Planet } from "./Planet";

const init = (k) =>
  ({
    task: {
      date: today(),
      time: "18:00",
      priority: "中",
      project: "",
      done: "",
      body: "",
    },
    project: {
      start: today(),
      progress: 0,
      client: "",
      budget: 0,
      date: date(30),
      logo: 0,
      body: "",
    },
    deal: {
      client: "",
      body: "",
      days: 10,
      rate: 1200,
      reserve: 15,
      date: date(7),
      project: "",
    },
    note: { tag: "未分类", date: today(), body: "", fav: false },
    idea: { tag: "未分类", date: today(), body: "", fav: false },
    bill: { project: "", kind: "收入", amount: 0, date: today() },
    asset: { kind: "域名", url: "", date: date(365), body: "", amount: 0 },
  })[k];
export function Editor({ k, original }) {
  const { db, save, close } = useOS(),
    [n, set] = useState(() => ({ title: "", ...init(k), ...original }));
  const change = (patch) => set((prev) => ({ ...prev, ...patch }));
  const input = (key, label, props = {}) => (
    <label>
      {label}
      <input
        value={n[key]}
        onChange={(e) => change({ [key]: e.target.value })}
        {...props}
      />
    </label>
  );
  const choice = (key, label, options) => (
    <label>
      {label}
      <select
        value={n[key]}
        onChange={(e) => change({ [key]: e.target.value })}
      >
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  const price = (key, label, min = 0, max = 1e10) =>
    input(key, label, { type: "number", min, max, step: 0.01, required: true });
  const dateInput = input(
    "date",
    {
      task: "到期日",
      project: "交付日期",
      deal: "下次跟进",
      bill: "记账日期",
      asset: "到期日",
    }[k],
    {
      type: "date",
      required: true,
      min: "1900-01-01",
      max: k === "bill" ? today() : "9999-12-31",
    },
  );
  const linked = (
    <label>
      关联项目
      <select
        value={n.project ?? ""}
        onChange={(e) => change({ project: e.target.value })}
      >
        <option value="">不关联</option>
        {db.project.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
    </label>
  );
  function submit(e) {
    e.preventDefault();
    const data = {
      ...n,
      title: n.title.trim(),
      id: n.id || uid(),
      sample: false,
    };
    if (!data.title) return alert("请输入标题");
    if (data.tag !== undefined) data.tag = data.tag.trim() || "未分类";
    if (n.url && !/^https?:\/\//i.test(n.url))
      return alert("网址需要以 http:// 或 https:// 开头");
    for (const key of [
      "amount",
      "days",
      "rate",
      "reserve",
      "progress",
      "budget",
    ])
      if (key in data) data[key] = Number(data[key]);
    if (
      save(
        {
          [k]: n.id
            ? db[k].map((v) => (v.id === n.id ? data : v))
            : [data, ...db[k]],
        },
        names[k] + "已保存",
      )
    )
      close();
  }
  function remove() {
    if (
      !confirm(
        "删除「" +
          n.title +
          "」？" +
          (k === "project" ? "关联的账单和任务将保留并解除关联。" : ""),
      )
    )
      return;
    const patch = { [k]: db[k].filter((v) => v.id !== n.id) };
    if (k === "project")
      for (const name of ["task", "deal", "bill"])
        patch[name] = db[name].map((v) =>
          v.project === n.id ? { ...v, project: "" } : v,
        );
    if (save(patch, "已删除")) close();
  }
  return (
    <form className="fields" onSubmit={submit}>
      {input("title", names[k] + "名称", {
        required: true,
        autoFocus: true,
        placeholder: "输入" + names[k] + "名称",
        maxLength: 90,
      })}
      {k === "task" && (
        <>
          <div className="pair">
            {dateInput}
            {input("time", "时间", { type: "time", required: true })}
          </div>
          <div className="pair">
            {choice("priority", "优先级", ["高", "中", "低"])}
            {linked}
          </div>
          <label className="line">
            <input
              type="checkbox"
              checked={!!n.done}
              onChange={(e) =>
                change({ done: e.target.checked ? today() : "" })
              }
            />
            已完成
          </label>
        </>
      )}
      {k === "project" && (
        <>
          <div className="pair">
            {input("client", "客户", { maxLength: 60 })}
            {dateInput}
          </div>
          <div className="pair">
            {price("budget", "合同金额（元）")}
            <label>
              手动进度 · {n.progress}%
              <input
                type="range"
                min="0"
                max="100"
                value={n.progress}
                onChange={(e) => change({ progress: +e.target.value })}
              />
            </label>
          </div>
          <div className="pickicons">
            {logos.map((_, i) => (
              <button
                type="button"
                aria-label={"图标 " + (i + 1)}
                key={i}
                className={n.logo === i ? "chosen" : ""}
                onClick={() => change({ logo: i })}
              >
                <ProjectIcon logo={i} />
              </button>
            ))}
          </div>
        </>
      )}
      {k === "deal" && (
        <>
          <div className="pair">
            {input("client", "客户", { required: true, maxLength: 60 })}
            {dateInput}
          </div>
          <div className="triple">
            {price("days", "开发人天", 0.01, 9999)}
            {price("rate", "人天单价（元）", 1, 1e7)}
            {price("reserve", "预留比例（%）", 0, 500)}
          </div>
          <p className="quote">
            预计报价 <strong>{money(cost(n))}</strong>
          </p>
        </>
      )}
      {k === "bill" && (
        <>
          <div className="pair">
            {choice("kind", "类型", ["收入", "支出"])}
            {price("amount", "金额（元）", 0.01)}
          </div>
          <div className="pair">
            {linked}
            {dateInput}
          </div>
        </>
      )}
      {k === "asset" && (
        <>
          <div className="triple">
            {choice("kind", "资产类型", [
              "域名",
              "服务器",
              "订阅",
              "软件",
              "其他",
            ])}
            {price("amount", "续费金额（元）")}
            {dateInput}
          </div>
          {input("url", "管理网址（可选）", {
            type: "url",
            placeholder: "https://…",
          })}
        </>
      )}
      {["idea", "note"].includes(k) && (
        <>
          <div className="pair">
            {input("tag", "分类", { list: "tags", maxLength: 20 })}
            <label className="line">
              <input
                type="checkbox"
                checked={n.fav}
                onChange={(e) => change({ fav: e.target.checked })}
              />
              星标收藏
            </label>
          </div>
          <datalist id="tags">
            {[...new Set(db[k].map((t) => t.tag))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </datalist>
        </>
      )}
      {k !== "bill" && (
        <label>
          {k === "deal" ? "需求描述" : k === "note" ? "正文" : "补充说明"}
          <textarea
            rows={k === "note" ? 10 : 4}
            value={n.body}
            onChange={(e) => change({ body: e.target.value })}
            placeholder={k === "asset" ? "请勿存放密码或密钥" : "在这里记录…"}
          />
        </label>
      )}
      <div className="actions">
        {n.id && (
          <button className="danger" type="button" onClick={remove}>
            <Trash2 />
            删除
          </button>
        )}
        <button type="button" className="push" onClick={close}>
          取消
        </button>
        <button className="primary">
          <Check />
          保存{names[k]}
        </button>
      </div>
    </form>
  );
}
export function Title({ k, sub, children }) {
  const [, title, Icon] = navigation.find((n) => n[0] === k);
  return (
    <div className="line pageTitle">
      <div>
        <h1>
          <Icon />
          {title}
        </h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  );
}
function ProjectCard({ n }) {
  const { db, edit } = useOS();
  const tasks = db.task.filter((t) => t.project === n.id);
  const paid = sum(
    db.bill.filter((b) => b.kind === "收入" && b.project === n.id),
    "amount",
  );
  return (
    <div className="panel card">
      <button className="line text" onClick={() => edit("project", n)}>
        <ProjectIcon logo={n.logo} />
        <h3>{n.title}</h3>
        <Pencil className="push" />
      </button>
      <p>
        {n.client || "个人项目"} · {n.date} 交付
      </p>
      <div>
        <div className="line">
          <small>
            已完成 {tasks.filter((t) => t.done).length}/{tasks.length} 项任务
          </small>
          <strong className="push">{n.progress}%</strong>
        </div>
        <Progress v={n.progress} color={colors[n.logo % 6]} />
      </div>
      <p>
        已收 {money(paid)} / {money(n.budget)}
      </p>
      <div className="actions">
        <button onClick={() => edit("task", { project: n.id })}>
          <Plus />
          任务
        </button>
        <button
          onClick={() =>
            edit("bill", {
              project: n.id,
              title: n.title + " 收款",
              amount: Math.max(0, Math.round((n.budget - paid) * 100) / 100),
            })
          }
        >
          <Wallet />
          收款
        </button>
      </div>
    </div>
  );
}
function DealCard({ n }) {
  const { db, edit, save, go, setDraft } = useOS();
  const [printable, setPrint] = useState(false);
  const total = cost(n),
    title = "项目报价 · " + n.title;
  function convert() {
    const project = {
      ...init("project"),
      title: n.title,
      client: n.client,
      budget: total,
      id: uid(),
      body: n.body,
    };
    if (
      confirm("按 " + money(total) + " 创建「" + n.title + "」项目？") &&
      save(
        {
          project: [project, ...db.project],
          deal: db.deal.map((d) =>
            d === n ? { ...d, project: project.id, sample: false } : d,
          ),
        },
        "已转为项目",
      )
    )
      go("project");
  }
  function quote() {
    const lines = [
      title,
      "日期  " + today(),
      "客户  " + n.client,
      "",
      "交付范围",
      n.body || "以双方确认的需求为准",
      "",
      "工作量  " + n.days + " 人天",
      "人天价格  " + money(n.rate),
      "基础金额  " + money(n.days * n.rate),
      "风险预留  " + n.reserve + "%",
      "预计总价（取整）  " + money(total),
      "",
      "报价为项目估算，交付范围及费用需双方确认。",
    ];
    download(lines.join("\n"), title + ".txt");
  }
  return (
    <div className="panel card">
      <button className="line text" onClick={() => edit("deal", n)}>
        <h3>{n.title}</h3>
        <Pencil className="push" />
      </button>
      <small>
        {n.client} · {n.project ? "已转为项目" : n.date + " 跟进"}
      </small>
      <p className="clip">{n.body}</p>
      <div className="quote">
        {n.days} 人天 × {money(n.rate)} ＋ {n.reserve}%
        <strong>{money(total)}</strong>
      </div>
      <div className="actions">
        <button onClick={() => setPrint(true)}>
          <FileText />
          报价单
        </button>
        <button
          onClick={() => {
            setDraft(
              prompts[0] +
                "\n" +
                n.title +
                "\n" +
                n.body +
                "\n预计 " +
                n.days +
                " 人天，报价 " +
                money(total),
            );
            go("ai");
          }}
        >
          <Sparkles />
          需求分析
        </button>
        {n.project ? (
          <button onClick={() => edit("project", byId(db.project, n.project))}>
            关联项目
          </button>
        ) : (
          <button className="primary" onClick={convert}>
            转项目
            <ArrowRight />
          </button>
        )}
      </div>
      {printable && (
        <Quote
          n={n}
          total={total}
          quote={quote}
          close={() => setPrint(false)}
        />
      )}
    </div>
  );
}
function Quote({ n, total, quote, close }) {
  const ref = React.useRef();
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} className="paper" onCancel={close}>
      <div className="sheet">
        <small>MyOS / 项目报价单</small>
        <h1>{n.title}</h1>
        <p>
          客户　{n.client}　　报价日期　{today()}
        </p>
        <h3>交付范围</h3>
        <p className="scope">{n.body || "以双方确认的需求为准"}</p>
        <h3>费用明细</h3>
        {[
          ["开发工作量", n.days + " 人天"],
          ["人天单价", money(n.rate)],
          ["基础金额", money(n.days * n.rate)],
          ["风险预留", n.reserve + "%"],
          ["预计总价（取整）", money(total)],
        ].map(([k, v]) => (
          <div className="line" key={k}>
            {k}
            <strong className="push">{v}</strong>
          </div>
        ))}
        <p>报价为项目估算，交付范围及费用需双方确认。</p>
      </div>
      <div className="actions">
        <button onClick={close}>关闭</button>
        <button onClick={quote}>
          <Download />
          文本
        </button>
        <button className="primary" onClick={() => window.print()}>
          <Printer />
          打印 / PDF
        </button>
      </div>
    </dialog>
  );
}
function Memo({ n, k }) {
  const { db, save, edit } = useOS();
  return (
    <div className="panel card">
      <div className="line">
        <span
          className="tag truncate"
          style={{ "--c": colors[n.tag.charCodeAt(0) % 6] }}
        >
          {n.tag}
        </span>
        <small>{n.date}</small>
        <button
          className={"icon push " + (n.fav ? "gold" : "")}
          title="切换收藏"
          onClick={() =>
            save({
              [k]: db[k].map((x) =>
                x.id === n.id ? { ...x, fav: !x.fav, sample: false } : x,
              ),
            })
          }
        >
          <Star fill={n.fav ? "currentColor" : "none"} />
        </button>
      </div>
      <button className="text" onClick={() => edit(k, n)}>
        <h3>{n.title}</h3>
        <p className="clip">{n.body || "点击编辑"}</p>
      </button>
      <div className="actions">
        {k === "idea" ? (
          <button
            onClick={() =>
              edit("note", { title: n.title, body: n.body, tag: n.tag })
            }
          >
            存为笔记
            <ArrowRight />
          </button>
        ) : (
          <button
            onClick={() =>
              download("# " + n.title + "\n\n" + n.body, n.title + ".md")
            }
          >
            <Download />
            Markdown
          </button>
        )}
        <button onClick={() => edit("task", { title: n.title, body: n.body })}>
          <Plus />
          任务
        </button>
      </div>
    </div>
  );
}
function Asset({ n }) {
  const { edit } = useOS();
  return (
    <div className="panel card">
      <button className="line text" onClick={() => edit("asset", n)}>
        <h3>{n.title}</h3>
        <Pencil className="push" />
      </button>
      <p>
        {n.kind} · 续费 {money(n.amount)}
      </p>
      <strong className={n.date <= date(7) ? "danger" : ""}>
        {n.date} {n.date < today() ? "已逾期" : "到期"}
      </strong>
      <p className="clip">{n.body}</p>
      {/^https?:\/\//i.test(n.url) && (
        <a href={n.url} target="_blank" rel="noreferrer">
          管理网址 ↗
        </a>
      )}
    </div>
  );
}
function Bill({ n }) {
  const { db, edit } = useOS();
  return (
    <button className="billrow" onClick={() => edit("bill", n)}>
      <span className="truncate">{n.title}</span>
      <small className="truncate">
        {byId(db.project, n.project)?.title || "个人"}
      </small>
      <small>{n.date}</small>
      <strong className={n.kind === "收入" ? "green" : "danger"}>
        {n.kind === "收入" ? "+" : "−"}
        {money(n.amount)}
      </strong>
      <Pencil />
    </button>
  );
}
function Totals({ items }) {
  return (
    <div className="triple">
      {items.map(([title, value], i) => (
        <div className="panel" key={title}>
          <p>{title}</p>
          <h1 style={{ color: colors[i] }}>{value}</h1>
        </div>
      ))}
    </div>
  );
}
function RPG() {
  const { db, open } = useOS(),
    v = xp(db),
    done = db.task.filter((t) => t.done).length,
    total = sum(db.focus, "minutes");
  const achievements = [
    ["行动派", done, 10, ClipboardList],
    ["专注大师", total, 600, Timer],
    ["写作达人", db.note.length, 20, FileText],
    ["灵感捕手", db.idea.length, 10, Lightbulb],
    [
      "交付专家",
      db.project.filter((p) => p.progress === 100).length,
      5,
      Trophy,
    ],
    ["星级创造者", v, 3000, Zap],
  ];
  return (
    <>
      <Title k="rpg" sub="完成任务、记录想法与保持专注，积累成长经验。">
        <button className="primary push" onClick={() => open("focus")}>
          <Timer />
          专注计时
        </button>
      </Title>
      <div className="panel rank">
        <Trophy />
        <div>
          <h1>
            Lv.{level(v)} · {db.profile.name}
          </h1>
          <Progress v={(v % 250) / 2.5} color="var(--accent)" />
          <p>
            {fmt(v)} XP · 再获得 {250 - (v % 250)} XP 升级
          </p>
        </div>
      </div>
      <Totals
        items={[
          ["完成任务", done + " 项"],
          ["累计专注", minutes(total)],
          ["今日经验", v - xp(db, date(-1)) + " XP"],
        ]}
      />
      <Block title="成就徽章" icon={Shield}>
        <div className="cards">
          {achievements.map(([name, count, target, Icon]) => (
            <div
              className={"award line " + (count >= target ? "unlocked" : "")}
              key={name}
            >
              <Icon />
              <div>
                <h3>{name}</h3>
                <small>
                  {count >= target ? "已解锁" : count + " / " + target}
                </small>
              </div>
            </div>
          ))}
        </div>
      </Block>
      <Block title="经验规则" icon={Zap}>
        <p>
          每完成一项任务 +30 XP，每篇笔记 +20 XP，每个灵感 +10
          XP，完成专注计时每分钟 +1 XP。每 250 XP
          升一级。删除内容或取消完成会扣回对应经验。
        </p>
      </Block>
    </>
  );
}
const subtitles = {
  task: "按优先级和截止日期安排工作，点击标题编辑。",
  project: "跟进交付进度，关联任务和实际回款。",
  deal: "记录客户需求，按人天估算报价并转为项目。",
  bill: "追踪实际收支，点击流水编辑。",
  note: "按分类探索知识，点击彩色节点或分类筛选笔记。",
  idea: "捕捉想法，把它们变成笔记或任务。",
  asset: "管理域名、服务器与订阅的续费日期。",
};
export function Workspace({ k }) {
  const { db, edit } = useOS(),
    [q, set] = useState(""),
    [mode, pick] = useState("全部"),
    [tag, choose] = useState(""),
    [mo, setMo] = useState(month()),
    [project, setP] = useState("");

  const tags = [...new Set((db[k] || []).map((n) => n.tag).filter(Boolean))];
  React.useEffect(() => {
    if (tag && !tags.includes(tag)) choose("");
    if (project && !byId(db.project, project)) setP("");
  }, [db, tag, project]);
  if (k === "rpg")
    return (
      <div className="stack">
        <RPG />
      </div>
    );
  const options = {
    task: ["待办", "今天", "已完成"],
    deal: ["跟进中", "已转项目"],
    project: ["进行中", "已交付"],
    bill: ["收入", "支出"],
    asset: ["临近到期", "已逾期"],
    note: ["收藏"],
    idea: ["收藏"],
  };
  const subset = db[k].filter(
    (n) =>
      (!project || n.project === project) &&
      (k !== "bill" || !mo || n.date.startsWith(mo)),
  );
  const list = subset.filter(
    (n) =>
      (!tag || tag === n.tag) &&
      [n.title, n.tag, n.client, n.body, n.kind]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      ({
        全部: true,
        待办: !n.done,
        今天: n.done ? n.done === today() : n.date <= today(),
        已完成: !!n.done,
        进行中: n.progress < 100,
        已交付: n.progress === 100,
        跟进中: !n.project,
        已转项目: !!n.project,
        收藏: n.fav,
        临近到期: n.date >= today() && n.date <= date(7),
        已逾期: n.date < today(),
      }[mode] ??
        mode === n.kind),
  );
  if (k === "task" || k === "asset")
    list.sort(
      (a, b) =>
        +!!a.done - +!!b.done ||
        (a.date + a.time).localeCompare(b.date + b.time),
    );
  if (k === "bill") list.sort((a, b) => b.date.localeCompare(a.date));
  const income = sum(
      subset.filter((n) => n.kind === "收入"),
      "amount",
    ),
    out = sum(
      subset.filter((n) => n.kind === "支出"),
      "amount",
    );
  const inline = ["task", "bill"].includes(k);
  return (
    <div className="stack">
      <Title k={k} sub={subtitles[k]}>
        <button
          className="primary push"
          onClick={() =>
            edit(
              k,
              k === "note" && tag ? { tag } : inline ? { project } : undefined,
            )
          }
        >
          <Plus />
          新建{names[k]}
        </button>
      </Title>
      {k === "bill" && (
        <>
          <div className="actions">
            <input
              className="month"
              aria-label="账单月份"
              type="month"
              value={mo}
              onChange={(e) => setMo(e.target.value)}
            />
            <button onClick={() => setMo(month())}>本月</button>
            <button onClick={() => setMo("")}>全部月份</button>
          </div>
          <Totals
            items={[
              ["收入", money(income)],
              ["支出", money(out)],
              ["结余", money(income - out)],
            ]}
          />
        </>
      )}
      {k === "note" && <Planet tags={tags} tag={tag} choose={choose} />}
      {k === "deal" && (
        <Totals
          items={[
            ["待跟进商机", db.deal.filter((t) => !t.project).length + " 个"],
            [
              "预计报价合计",
              money(
                db.deal
                  .filter((t) => !t.project)
                  .reduce((a, d) => a + cost(d), 0),
              ),
            ],
            ["已转为项目", db.deal.filter((t) => t.project).length + " 个"],
          ]}
        />
      )}
      <div className="actions filters">
        {["全部", ...options[k]].map((s) => (
          <button
            key={s}
            className={s === mode ? "active" : ""}
            onClick={() => pick(s)}
          >
            {s}
          </button>
        ))}
        {inline && (
          <select
            value={project}
            aria-label="项目筛选"
            onChange={(e) => setP(e.target.value)}
          >
            <option value="">所有项目</option>
            {db.project.map((n) => (
              <option value={n.id} key={n.id}>
                {n.title}
              </option>
            ))}
          </select>
        )}
        {["idea", "note"].includes(k) && (
          <select
            value={tag}
            aria-label="分类筛选"
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">所有分类</option>
            {tags.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        )}
        <input
          type="search"
          className="push"
          value={q}
          placeholder={"搜索" + names[k] + "…"}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      {list.length ? (
        <div className={inline ? "panel listing" : "cards"}>
          {list.map((n) => {
            const Item = {
              deal: DealCard,
              project: ProjectCard,
              note: Memo,
              idea: Memo,
              bill: Bill,
              asset: Asset,
            }[k];
            return k === "task" ? (
              <TaskRow key={n.id} t={n} full />
            ) : (
              <Item key={n.id} n={n} k={k} />
            );
          })}
        </div>
      ) : (
        <p className="empty panel">暂无匹配的{names[k]}</p>
      )}
      {k === "bill" && <Trend />}
    </div>
  );
}
