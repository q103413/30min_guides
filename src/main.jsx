import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  X,
  Check,
  Search,
  ChevronDown,
  CalendarDays,
  Bell,
  Menu,
  Settings,
  ChevronRight,
  Timer,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  Context,
  useOS,
  sections,
  navigation,
  MS_KEY,
  today,
  seed,
  date,
  names,
  createTypes,
  colors,
  uid,
  level,
  xp,
  shortDate,
} from "./model";
import { Robot } from "./Scene";
import { Dashboard } from "./Dashboard";
import { Workspace, Editor } from "./Workspace";
import { Assistant, Tools, Preferences } from "./Extras";
import "./style.css";

function Logo() {
  return (
    <svg viewBox="0 0 40 40" width="38" fill="none">
      <defs>
        <linearGradient id="mark" x2=".8" y2="1">
          <stop stopColor="#c3acff" />
          <stop offset="1" stopColor="#7540ff" />
        </linearGradient>
      </defs>
      <path
        d="M2 31V10L10 5l10 12 10-12 8 5v21l-8 5V18L20 30 10 18v18Z"
        fill="url(#mark)"
      />
      <path d="M10 18L2 10v21l8 5zM20 17v13L30 18V5Z" fill="#7345e4" />
    </svg>
  );
}
function Sidebar() {
  const { page, go, db, setMobile, compact, setCompact } = useOS();
  return (
    <>
      <div className="shade" onClick={() => setMobile(false)} />
      <aside>
        <div className="brand">
          <button onClick={() => go("home")}>
            <Logo />
            <span>MyOS</span>
          </button>
          <button
            className="icon desktop"
            aria-label="折叠菜单"
            onClick={() => setCompact(!compact)}
          >
            {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <button className="icon mobile" onClick={() => setMobile(false)}>
            <X />
          </button>
        </div>
        <nav>
          {sections.map(([name, ...list]) => (
            <div key={name}>
              <small>{name}</small>
              {list.map(([id, title, Icon]) => (
                <button
                  title={title}
                  key={id}
                  onClick={() => go(id)}
                  className={page === id ? "selected" : ""}
                >
                  <Icon />
                  <span>{title}</span>
                  {id === "task" && db.task.some((t) => !t.done) && (
                    <b>{db.task.filter((t) => !t.done).length}</b>
                  )}
                  {id === "ai" && <em>AI</em>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebottom">
          <button
            title="系统设置"
            className={page === "settings" ? "selected" : ""}
            onClick={() => go("settings")}
          >
            <Settings />
            <span>系统设置</span>
          </button>
          <button
            title="个人设置"
            className="profile"
            onClick={() => go("settings")}
          >
            <div className="avatar">
              <Robot />
            </div>
            <div className="info">
              <strong>{db.profile.name}</strong>
              <small>
                Lv.{level(xp(db))} · {rank(xp(db))}
              </small>
            </div>
            <ChevronRight />
          </button>
        </div>
      </aside>
    </>
  );
}
function rank(v) {
  return v < 500
    ? "探索者"
    : v < 1500
      ? "创造者"
      : v < 3000
        ? "开拓者"
        : "领航者";
}
function Header() {
  const {
    open,
    reminders,
    setMobile,
    clock,
    focus,
    page,
    layoutMode,
    changeLayout,
  } = useOS();
  return (
    <header>
      <button
        className="mobile icon"
        aria-label="打开导航"
        onClick={() => setMobile(true)}
      >
        <Menu />
      </button>
      <button
        className="search"
        aria-label="全局搜索"
        onClick={() => open("search")}
      >
        <Search />
        <span>搜索任务、项目、笔记...</span>
        <kbd>{navigator.platform.includes("Mac") ? "⌘" : "Ctrl"} K</kbd>
      </button>
      <div className="push" />
      {focus ? (
        <button className="pill live" onClick={() => open("focus")}>
          <Timer />
          {countdown(focus)}
        </button>
      ) : (
        <span className="datetime">
          <CalendarDays />
          {clock.getFullYear()}年{clock.getMonth() + 1}月{clock.getDate()}日
          &nbsp;星期{"日一二三四五六"[clock.getDay()]}
        </span>
      )}
      {page === "home" && (
        <button
          className={"icon layoutToggle " + (layoutMode ? "active" : "")}
          title="调整工作台布局"
          aria-pressed={layoutMode}
          onClick={() => changeLayout(!layoutMode)}
        >
          <SlidersHorizontal />
        </button>
      )}
      <button
        className="icon bell"
        title="到期提醒"
        onClick={() => open("bell")}
      >
        <Bell />
        {reminders.length > 0 && <b />}
      </button>
      <span className="divider" />
      <button className="primary" onClick={() => open("create")}>
        <Plus />
        快速创建
        <ChevronDown size={15} />
      </button>
    </header>
  );
}
const countdown = (f) => {
  const n = f.end
    ? Math.max(0, Math.ceil((f.end - Date.now()) / 1000))
    : f.left;
  return (
    String(Math.floor(n / 60)).padStart(2, "0") +
    ":" +
    String(n % 60).padStart(2, "0")
  );
};
function TimerView() {
  const { db, focus, saveFocus } = useOS();
  const [duration, set] = useState(db.profile.focus);

  return (
    <div className="timer center">
      <div className="clock">{focus ? countdown(focus) : duration + ":00"}</div>
      {focus ? (
        <>
          <p>{focus.end ? "保持专注，关闭弹窗后继续计时" : "已暂停"}</p>
          <div className="actions">
            <button
              onClick={() => {
                if (confirm("放弃本轮计时？")) saveFocus(null);
              }}
            >
              <RotateCcw />
              重置
            </button>
            <button
              className="primary"
              onClick={() =>
                saveFocus(
                  focus.end
                    ? {
                        ...focus,
                        left: Math.max(
                          1,
                          Math.ceil((focus.end - Date.now()) / 1000),
                        ),
                        end: null,
                      }
                    : { ...focus, end: Date.now() + focus.left * 1000 },
                )
              }
            >
              {focus.end ? (
                <>
                  <Pause />
                  暂停
                </>
              ) : (
                <>
                  <Play />
                  继续
                </>
              )}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="actions">
            {[...new Set([5, 15, 25, 45, db.profile.focus])].map((n) => (
              <button
                key={n}
                className={n === duration ? "active" : ""}
                onClick={() => set(n)}
              >
                {n} 分钟
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() =>
              saveFocus({
                id: uid(),
                minutes: duration,
                end: Date.now() + duration * 60000,
              })
            }
          >
            <Play />
            开始计时
          </button>
        </>
      )}
    </div>
  );
}
function Palette({ type }) {
  const { db, go, open, edit, reminders } = useOS();
  const [text, set] = useState("");
  if (type === "create")
    return (
      <div className="choices">
        {createTypes.map((k, i) => {
          const Icon = byPage(k)[2];
          return (
            <button key={k} onClick={() => edit(k)}>
              <Icon color={colors[i % 6]} />
              新建{names[k]}
              <Plus className="push" />
            </button>
          );
        })}
      </div>
    );
  const matches = [
    ...navigation.map(([k, title, Icon]) => ({
      title,
      Icon,
      sub: "跳转",
      fn: () => go(k),
    })),
    ...createTypes.flatMap((k) =>
      db[k].map((n) => ({
        title: n.title,
        sub: names[k],
        extra: [n.body, n.tag, n.client].join(" "),
        Icon: byPage(k)[2],
        fn: () => edit(k, n),
      })),
    ),
  ];
  const items =
    type === "bell"
      ? reminders
      : matches.filter((m) =>
          (m.title + " " + (m.extra || ""))
            .toLowerCase()
            .includes(text.trim().toLowerCase()),
        );
  return (
    <>
      {type === "search" ? (
        <input
          autoFocus
          placeholder="搜索内容或跳转到模块…"
          value={text}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) items[0]?.fn();
          }}
        />
      ) : (
        <p>未来 7 天内到期及已逾期的事项</p>
      )}
      <div className="results">
        {items.map(({ title, sub, Icon, fn }, i) => (
          <button key={i} onClick={fn}>
            <Icon />
            <span>{title}</span>
            <small className="push">{sub}</small>
            <ChevronRight />
          </button>
        ))}
        {!items.length && (
          <p>{type === "bell" ? "近期没有到期提醒" : "没有匹配结果"}</p>
        )}
      </div>
    </>
  );
}
function Pet() {
  const { db, go, open } = useOS();
  const [n, set] = useState(0);
  const completed = db.task.filter((t) => t.done === today()).length;
  const msg = [
    "我是小星！今天完成了 " + completed + " 个任务，来一轮专注吗？",
    "摸摸头，能量充满了！要记下此刻的灵感吗？",
    "你有 " + db.note.length + " 篇笔记，去星球里转一圈吧。",
    "整理待办，先做一件最重要的事。",
  ];
  return (
    <div className="petRoom center">
      <button key={n} onClick={() => set((n + 1) % 4)}>
        <Robot />
      </button>
      <p>{msg[n]}</p>
      <div className="actions">
        <button onClick={() => set((n + 1) % 4)}>摸摸小星</button>
        <button
          className="primary"
          onClick={() =>
            n === 0 ? open("focus") : go(["home", "idea", "note", "task"][n])
          }
        >
          {["开始专注", "打开灵感库", "知识星球", "查看任务"][n]}
        </button>
      </div>
    </div>
  );
}
const byPage = (k) => navigation.find((a) => a[0] === k);
const labels = {
  create: "快速创建",
  search: "全局搜索",
  focus: "专注计时",
  bell: "到期提醒",
  pet: "小星 · 桌面伙伴",
};
function Dialog({ modal }) {
  const { close } = useOS();
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  const { type, k, item } = modal;
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current && type !== "editor") close();
      }}
    >
      <div className="dialogbody">
        <div className="line">
          <h2>{labels[type] || (item?.id ? "编辑" : "新建") + names[k]}</h2>
          <button className="icon push" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {type === "editor" ? (
          <Editor k={k} original={item} />
        ) : type === "focus" ? (
          <TimerView />
        ) : type === "pet" ? (
          <Pet />
        ) : (
          <Palette type={type} />
        )}
      </div>
    </dialog>
  );
}
function fromStorage() {
  try {
    const data = JSON.parse(localStorage.getItem(MS_KEY));
    if (data?.version === 1) return data;
    const demo = seed();
    localStorage.setItem(MS_KEY, JSON.stringify(demo));
    return demo;
  } catch {
    alert("无法访问本地存储，请检查浏览器权限。");
    return seed();
  }
}
function App() {
  const [db, setDB] = useState(fromStorage);
  const getPage = () => byPage(location.hash.slice(1))?.[0] || "home";
  const [page, setPage] = useState(getPage),
    [mobile, setMobile] = useState(false),
    [compact, setCompact] = useState(false);
  const [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [clock, tick] = useState(new Date());
  const [draft, setDraft] = useState(""),
    [apiKey, setApiKey] = useState(""),
    [chat, setChat] = useState([]);
  const latest = useRef(db),
    timeout = useRef();
  function notify(msg) {
    clearTimeout(timeout.current);
    setToast(msg);
    timeout.current = setTimeout(() => setToast(""), 2900);
  }
  function save(changes, msg) {
    const next = { ...latest.current, ...changes };
    if (
      changes.profile &&
      changes.profile.endpoint !== latest.current.profile.endpoint
    )
      setApiKey("");
    try {
      localStorage.setItem(MS_KEY, JSON.stringify(next));
    } catch {
      alert("保存失败，请检查存储权限或空间。可在设置中导出数据。");
      return false;
    }
    latest.current = next;
    setDB(next);
    if (msg) notify(msg);
    return true;
  }
  const focus = db.timer;
  function saveFocus(timer) {
    save({ timer });
  }
  useEffect(() => {
    const id = setInterval(
      () => {
        tick(new Date());
        const d = latest.current,
          t = d.timer;
        if (t?.end && t.end <= Date.now()) {
          if (
            !save(
              {
                timer: null,
                focus: [
                  { id: t.id, minutes: t.minutes, date: date(0, t.end) },
                  ...d.focus,
                ],
              },
              "专注完成！ +" + t.minutes + " XP",
            )
          )
            clearInterval(id);
        }
      },
      focus ? 1000 : 30000,
    );
    return () => clearInterval(id);
  }, [focus]);
  useEffect(() => {
    function sync(e) {
      if (e.key !== MS_KEY || !e.newValue) return;
      try {
        const next = JSON.parse(e.newValue);
        if (next.version === 1) {
          if (next.profile.endpoint !== latest.current.profile.endpoint)
            setApiKey("");
          latest.current = next;
          setDB(next);
          notify("已同步其他页面的更改");
        }
      } catch {}
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const close = () => setModal(null);
  const open = (type, props) => setModal({ type, ...props });
  function edit(k, item) {
    open("editor", { k, item });
  }
  function go(id) {
    close();
    setMobile(false);
    location.hash = id;
    setPage(id);
    scrollTo(0, 0);
  }
  useEffect(() => {
    function change() {
      setPage(getPage());
      close();
      setMobile(false);
      scrollTo(0, 0);
    }
    function keys(e) {
      if (e.key === "Escape") setMobile(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog")) open("search");
      }
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    document.title = byPage(page)[1] + " · MyOS";
  }, [page]);
  const reminders = ["task", "asset", "project", "deal"]
    .flatMap((k) =>
      db[k]
        .filter(
          (n) =>
            n.date <= date(7) &&
            !(n.done || n.progress === 100 || (k === "deal" && n.project)),
        )
        .map((n) => ({
          title: n.title,
          sub:
            names[k] +
            " · " +
            (n.date < today() ? "已逾期 " : n.date === today() ? "今天 " : "") +
            shortDate(n.date),
          date: n.date,
          Icon: byPage(k)[2],
          fn: () => edit(k, n),
        })),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const [layoutMode, changeLayout] = useState(false);
  useEffect(() => {
    changeLayout(false);
  }, [page]);
  const value = {
    page,
    layoutMode,
    changeLayout,
    go,
    db,
    save,
    notify,
    close,
    open,
    edit,
    clock,
    setMobile,
    compact,
    setCompact,
    focus,
    saveFocus,
    reminders,
    draft,
    setDraft,
    apiKey,
    setApiKey,
    chat,
    setChat,
  };
  return (
    <Context.Provider value={value}>
      <div
        className={
          "app " +
          (mobile ? "opened " : "") +
          (compact ? "compact " : "") +
          (db.profile.motion ? "" : "still")
        }
        style={{ "--accent": db.profile.accent }}
      >
        <Sidebar />
        <div className="body">
          <Header />
          <main key={page}>
            {page === "home" ? (
              <Dashboard />
            ) : page === "ai" ? (
              <Assistant />
            ) : page === "settings" ? (
              <Preferences />
            ) : page === "tool" ? (
              <Tools />
            ) : (
              <Workspace k={page} />
            )}
          </main>
        </div>
        {modal && <Dialog key={modal.type + (modal.k || "")} modal={modal} />}
        {toast && (
          <div className="toast" role="status">
            <Check />
            {toast}
          </div>
        )}
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
