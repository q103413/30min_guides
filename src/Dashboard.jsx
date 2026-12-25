import React, { useState } from "react";
import {
  useOS,
  today,
  date,
  month,
  money,
  fmt,
  sum,
  earnings,
  minutes,
  logos,
  byId,
  shortDate,
  colors,
  level,
  xp,
  dueToday,
  navigation,
} from "./model";
import { Landscape, Robot } from "./Scene";
import {
  Wallet,
  GripVertical,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Play,
  Check,
  Plus,
  ArrowRight,
  ChartNoAxesCombined,
  ListChecks,
  Layers,
  Flag,
  ChevronRight,
  Timer,
  Zap,
  FolderKanban,
} from "lucide-react";
export function Block({ title, icon: Icon, children, action, className = "" }) {
  return (
    <section className={"panel " + className}>
      <div className="line blocktitle">
        <Icon />
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function More({ to, label = "查看全部" }) {
  const { go } = useOS();
  return (
    <button className="subtle push" onClick={() => go(to)}>
      {label}
      <ChevronRight size={15} />
    </button>
  );
}
function Hero() {
  const { db, clock, open, focus } = useOS(),
    hour = clock.getHours();
  const count = dueToday(db).filter((t) => !t.done).length;
  const time = sum(
    db.focus.filter((f) => f.date === today()),
    "minutes",
  );
  const greet =
    hour < 5
      ? "夜深了"
      : hour < 11
        ? "早上好"
        : hour < 14
          ? "中午好"
          : hour < 18
            ? "下午好"
            : "晚上好";
  return (
    <section className="hero">
      <Landscape />
      <div className="heroleft">
        <h1>
          {greet}，{db.profile.name} <span className="wave">👋</span>
        </h1>
        <p>
          {count ? (
            <>
              今天还有 <strong>{count}</strong> 项任务待完成
              <span className="cheer">，继续加油！</span>
            </>
          ) : (
            "今天的清单已清空，享受自己的时间吧！"
          )}
        </p>
        <div className="line">
          <button className="glass" onClick={() => open("focus")}>
            {focus ? <Timer /> : <Play fill="currentColor" />}
            {focus ? "专注计时" : "开始专注"}
          </button>
          <span>
            今日专注 <strong>{minutes(time)}</strong>
          </span>
        </div>
      </div>
      <button
        className="pet"
        aria-label="和小星互动"
        onClick={() => open("pet")}
      >
        <Robot />
        <span>嗨，点点我！</span>
      </button>
    </section>
  );
}
function path(values, w, h, max, min = 0) {
  const step = w / (values.length - 1);
  const ys = values.map((v) => h - ((v - min) * h) / (max - min || 1));
  return ys.reduce(
    (s, y, i) =>
      i
        ? s +
          " C " +
          (i - 0.5) * step +
          " " +
          ys[i - 1] +
          ", " +
          (i - 0.5) * step +
          " " +
          y +
          ", " +
          i * step +
          " " +
          y
        : "M 0 " + y,
    "",
  );
}
function Spark({ values, id }) {
  const min = Math.min(...values),
    max = Math.max(...values);
  const d = path(values, 106, 37, max, min);
  return (
    <svg
      className="spark"
      viewBox="-2 -5 110 55"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".42" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + " V50H0Z"} fill={"url(#" + id + ")"} />
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
function Metrics() {
  const { db, go } = useOS();
  const cur = earnings(db, month()),
    prev = earnings(db, month(-1));
  const projects = db.project.filter((n) => n.progress < 100);
  const points = Array.from({ length: 10 }, (_, i) => date((i - 9) * 3));
  const metrics = [
    [
      "bill",
      Wallet,
      "本月收入",
      money(cur),
      "",
      prev ? (
        <>
          <strong>
            {cur >= prev ? "↗" : "↘"}{" "}
            {Math.abs((cur / prev - 1) * 100).toFixed(1)}%
          </strong>{" "}
          较上月
        </>
      ) : (
        "暂无上月记录"
      ),
      Array.from({ length: 10 }, (_, i) => earnings(db, month(i - 9))),
    ],
    [
      "project",
      FolderKanban,
      "进行中项目",
      projects.length,
      "个",
      <>
        <strong>{projects.filter((n) => n.date <= date(7)).length} 个</strong>{" "}
        近期到期
      </>,
      points.map(
        (day) =>
          db.project.filter(
            (p) => p.start <= day && (p.progress < 100 || p.date > day),
          ).length,
      ),
    ],
    [
      "note",
      BookOpen,
      "知识笔记",
      db.note.length,
      "篇",
      <>
        近 7 天{" "}
        <strong>+{db.note.filter((n) => n.date >= date(-6)).length} 篇</strong>
      </>,
      points.map((day) => db.note.filter((n) => n.date <= day).length),
    ],
    [
      "rpg",
      Zap,
      "成长经验",
      fmt(xp(db)),
      "XP",
      <>
        <strong>Lv.{level(xp(db))}</strong> 距升级 {250 - (xp(db) % 250)} XP
      </>,
      points.map((day) => xp(db, day)),
    ],
  ];
  return (
    <div className="metrics">
      {metrics.map(([to, Icon, title, value, unit, foot, values], i) => (
        <button
          key={to}
          className="panel metric"
          title={title + " · " + value + unit}
          style={{ "--c": colors[i] }}
          onClick={() => go(to)}
        >
          <div className="line">
            <div className="tile">
              <Icon />
            </div>
            {title}
          </div>
          <div className="value">
            {value} <small>{unit}</small>
          </div>
          <div className="under">{foot}</div>
          <Spark values={values} id={to + "spark"} />
        </button>
      ))}
    </div>
  );
}
export function TaskRow({ t, full = false }) {
  const { db, save, edit } = useOS();
  const p = byId(db.project, t.project);
  function toggle() {
    save(
      {
        task: db.task.map((n) =>
          n.id === t.id
            ? { ...n, done: n.done ? "" : today(), sample: false }
            : n,
        ),
      },
      t.done ? "任务已恢复" : "任务完成 · +30 XP",
    );
  }
  return (
    <div className={"taskrow " + (t.done ? "done" : "")}>
      <button
        className="tick"
        aria-label={t.done ? "撤销完成" : "完成任务"}
        aria-pressed={!!t.done}
        onClick={toggle}
      >
        {t.done && <Check />}
      </button>
      <button className="stretch" onClick={() => edit("task", t)}>
        <span className="truncate">{t.title}</span>
        <span
          className="push tag"
          style={{
            "--c": p
              ? colors[p.logo % 6]
              : t.priority === "低"
                ? colors[3]
                : colors[2],
          }}
        >
          {p
            ? p.title.split(" ")[0].slice(0, 8)
            : t.priority === "低"
              ? "学习"
              : "个人"}
        </span>
        <small className={t.date < today() && !t.done ? "danger" : ""}>
          {full || t.date !== today() ? shortDate(t.date) + " " : ""}
          {t.time}
        </small>
        <Flag
          size={15}
          aria-label={t.priority + "优先级"}
          strokeWidth="1.8"
          fill="currentColor"
          style={{
            color: t.done
              ? "#66677e"
              : { 高: "#fa788b", 中: "#f9b865", 低: "#64d8ba" }[t.priority],
          }}
        />
      </button>
    </div>
  );
}
function Today() {
  const { db, edit, go } = useOS(),
    tasks = dueToday(db);
  const done = tasks.filter((t) => t.done).length;
  return (
    <Block
      title="今日待办"
      icon={ListChecks}
      className="today"
      action={
        <>
          <span className="count">
            {done} / {tasks.length}
          </span>
          <button
            aria-label="新建任务"
            className="icon push"
            onClick={() => edit("task")}
          >
            <Plus />
          </button>
        </>
      }
    >
      <div className="rows">
        {tasks
          .slice()
          .sort((a, b) => Number(!!a.done) - Number(!!b.done))
          .slice(0, 5)
          .map((t) => (
            <TaskRow key={t.id} t={t} />
          ))}
        {!tasks.length && <p className="empty">暂无待办，点击 + 添加任务</p>}
      </div>
      <button className="alltasks" onClick={() => go("task")}>
        查看全部任务 <ArrowRight size={15} />
      </button>
    </Block>
  );
}
export function ProjectIcon({ logo }) {
  const Icon = logos[logo] || Layers;
  return (
    <span className={"projecticon logo" + logo}>
      <Icon />
    </span>
  );
}
export function Progress({ v, color }) {
  return (
    <div className="progress">
      <i style={{ width: v + "%", background: color }} />
    </div>
  );
}
function Projects() {
  const { db, edit } = useOS(),
    items = db.project.filter((p) => p.progress < 100).slice(0, 4);
  return (
    <Block
      title="项目进度"
      icon={Layers}
      className="projectblock"
      action={<More to="project" />}
    >
      <div className="rows">
        {items.map((p, i) => (
          <button
            className="projectrow"
            key={p.id}
            onClick={() => edit("project", p)}
          >
            <ProjectIcon logo={p.logo} />
            <div>
              <div className="line">
                <span className="truncate">{p.title}</span>
                <strong className="push">{p.progress}%</strong>
              </div>
              <Progress v={p.progress} color={colors[p.logo % 6]} />
            </div>
          </button>
        ))}
        {!items.length && <p className="empty">暂无进行中项目</p>}
      </div>
    </Block>
  );
}
export function Trend() {
  const { db } = useOS(),
    [range, set] = useState(6);
  const months = Array.from({ length: range }, (_, i) => month(i + 1 - range));
  const series = ["收入", "支出"].map((k) =>
    months.map((m) => earnings(db, m, k)),
  );
  const max = Math.max(...series.flat(), 1);
  return (
    <Block
      icon={ChartNoAxesCombined}
      title="收支趋势"
      action={
        <select
          aria-label="统计月份"
          className="push mini"
          value={range}
          onChange={(e) => set(+e.target.value)}
        >
          {[3, 6, 12].map((n) => (
            <option key={n} value={n}>
              近 {n} 个月
            </option>
          ))}
        </select>
      }
    >
      <div className="line legend">
        <span>● 收入</span>
        <span>● 支出</span>
      </div>
      <div className="plot">
        <svg viewBox="0 -6 500 142" preserveAspectRatio="none">
          {series.map((s, i) => {
            const line = path(s, 500, 125, max);
            return (
              <g key={i} style={{ color: colors[i] }}>
                <defs>
                  <linearGradient id={"line" + i} x2="0" y2="1">
                    <stop stopColor="currentColor" stopOpacity=".34" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d={line + "V135H0Z"} fill={"url(#line" + i + ")"} />
                <path
                  d={line}
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="2.7"
                />
              </g>
            );
          })}
        </svg>
        {months.map((m, i) => (
          <button
            key={m}
            aria-label={m + " 收入 " + series[0][i] + " 支出 " + series[1][i]}
            style={{ left: (i * 100) / (range - 1) + "%" }}
          >
            {+m.slice(-2)}月
            <span>
              {m}
              <br />
              收入 {money(series[0][i])}
              <br />
              支出 {money(series[1][i])}
            </span>
          </button>
        ))}
      </div>
    </Block>
  );
}
export function Dashboard() {
  const { go, db, save, layoutMode, changeLayout } = useOS();
  const [drag, setDrag] = useState(null);
  const layout = db.layout || [0, 1, 2, 3];
  function swap(i, j) {
    const next = [...layout];
    [next[i], next[j]] = [next[j], next[i]];
    save({ layout: next });
  }
  const panels = [
    <Today />,
    <Projects />,
    <Trend />,
    <Block icon={Zap} title="快捷入口">
      <div className="quick">
        {["ai", "note", "deal", "idea", "bill", "tool", "asset", "rpg"].map(
          (id, i) => {
            const [, title, Icon] = navigation.find((n) => n[0] === id);
            return (
              <button
                key={id}
                onClick={() => go(id)}
                style={{ "--c": colors[i % 6] }}
              >
                <span className="tile">
                  <Icon />
                </span>
                {title}
              </button>
            );
          },
        )}
      </div>
    </Block>,
  ];
  return (
    <div className="stack">
      <Hero />
      <Metrics />
      {layoutMode && (
        <div className="actions arrange">
          <span>拖动卡片或使用箭头排序</span>
          <button
            className="push"
            onClick={() => save({ layout: [0, 1, 2, 3] })}
          >
            还原
          </button>
          <button className="primary" onClick={() => changeLayout(false)}>
            完成
          </button>
        </div>
      )}
      <div className="twocol">
        {layout.map((id, i) => (
          <div
            key={id}
            className={
              "widget " +
              (layoutMode ? "moving " : "") +
              (drag === i ? "drag" : "")
            }
            draggable={layoutMode}
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", String(i));
              setDrag(i);
            }}
            onDragEnd={() => setDrag(null)}
            onDragOver={(e) => {
              if (drag !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              if (drag !== null) {
                e.preventDefault();
                swap(drag, i);
                setDrag(null);
              }
            }}
          >
            {layoutMode && (
              <div className="line">
                <GripVertical />
                <button
                  disabled={!i}
                  className="icon push"
                  title="前移"
                  onClick={() => swap(i, i - 1)}
                >
                  <ArrowUp />
                </button>
                <button
                  className="icon"
                  title="后移"
                  disabled={i === 3}
                  onClick={() => swap(i, i + 1)}
                >
                  <ArrowDown />
                </button>
              </div>
            )}
            {panels[id]}
          </div>
        ))}
      </div>
    </div>
  );
}
