import { createContext, useContext } from "react";
import {
  LayoutDashboard,
  Sparkles,
  BriefcaseBusiness,
  Wallet,
  Orbit,
  Lightbulb,
  Gamepad2,
  TerminalSquare,
  Server,
  Settings2,
  FolderKanban,
  ClipboardList,
  Layers,
  Code2,
  ShoppingBag,
  Bot,
  Rocket,
  Boxes,
  Cloud,
  Gem,
} from "lucide-react";
export const Context = createContext(null);
export const useOS = () => useContext(Context);
export const sections = [
  [
    "工作空间",
    ["home", "工作台", LayoutDashboard],
    ["ai", "AI 助手", Sparkles],
    ["task", "任务清单", ClipboardList],
  ],
  [
    "业务管理",
    ["project", "项目中心", FolderKanban],
    ["deal", "接单中心", BriefcaseBusiness],
    ["bill", "财务中心", Wallet],
  ],
  [
    "个人成长",
    ["note", "知识星球", Orbit],
    ["idea", "灵感库", Lightbulb],
    ["rpg", "成长系统", Gamepad2],
  ],
  [
    "效率工具",
    ["tool", "开发工具", TerminalSquare],
    ["asset", "数字资产", Server],
  ],
];
export const navigation = [
  ...sections.flatMap((g) => g.slice(1)),
  ["settings", "系统设置", Settings2],
];
export const names = {
  task: "任务",
  project: "项目",
  bill: "账单",
  deal: "商机",
  note: "笔记",
  idea: "灵感",
  asset: "资产",
};
export const createTypes = Object.keys(names);
export const colors = [
  "#9982ff",
  "#51daba",
  "#70acff",
  "#ffb968",
  "#ff879f",
  "#70d5ff",
];
export const logos = [
  Layers,
  ShoppingBag,
  Bot,
  Code2,
  Gem,
  Cloud,
  Boxes,
  Rocket,
];
export const shortDate = (day) => day?.slice(5).replace("-", "/");
export const date = (n = 0, from = new Date()) => {
  let d = new Date(from);
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const today = () => date();
export const uid = () =>
  crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now();
export const fmt = (v) =>
  Number(v).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
export const money = (v) => "¥" + fmt(v);
export const sum = (arr, key) =>
  Math.round(arr.reduce((v, n) => v + Number(n[key]), 0) * 100) / 100;
export const month = (i = 0) => {
  let d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + i);
  return date(0, d).slice(0, 7);
};
export const minutes = (n) =>
  n >= 60 ? Math.floor(n / 60) + "h " + (n % 60) + "m" : n + "m";
export const cost = (d) => Math.round(d.days * d.rate * (1 + d.reserve / 100));
export const byId = (arr, id) => arr.find((p) => p.id === id);
export const dueToday = (db, day = today()) =>
  db.task.filter((t) => (t.done ? t.done === day : t.date <= day));
export const earnings = (db, mo, kind = "收入") =>
  sum(
    db.bill.filter((b) => b.kind === kind && b.date.startsWith(mo)),
    "amount",
  );
export const xp = (db, day = "9999-12-31") =>
  db.task.filter((t) => t.done && t.done <= day).length * 30 +
  db.note.filter((n) => n.date <= day).length * 20 +
  db.idea.filter((n) => n.date <= day).length * 10 +
  sum(
    db.focus.filter((f) => f.date <= day),
    "minutes",
  );
export const level = (v) => 1 + Math.floor(v / 250);
export const MS_KEY = "myos-personal-1";
export const defaults = {
  name: "星野",
  accent: "#967aff",
  focus: 25,
  motion: true,
  endpoint: "",
  model: "",
  templates: [],
};
export const blank = () => ({
  version: 1,
  layout: [0, 1, 2, 3],
  profile: { ...defaults },
  ...Object.fromEntries([...createTypes, "focus"].map((k) => [k, []])),
});
export function seed() {
  const db = blank();
  db.project = [
    ["MyOS 个人工作台", "个人项目", 0, 78, 6, 0],
    ["AI 智能客服平台", "星河科技", 32000, 62, 12, 2],
    ["星选商城小程序", "星选零售", 18000, 45, 20, 1],
    ["云端数据看板", "蓝海工作室", 15000, 30, 32, 5],
    ["设计系统升级", "木星设计", 8800, 90, 3, 4],
    ["品牌展示站", "山海网络", 9800, 100, -2, 3],
  ].map(([title, client, budget, progress, d, logo], i) => ({
    id: "p" + i,
    title,
    client,
    budget,
    progress,
    date: date(d),
    logo,
    body: "",
    start: date(-34 + i * 6),
  }));
  db.task = [
    ["完成工作台 UI 设计稿", 0, "10:00", "高"],
    ["对接 AI 客服接口", 1, "14:00", "高"],
    ["整理本周项目周报", null, "16:30", "中"],
    ["阅读《深度工作》第三章", null, "20:00", "低"],
    ["优化商城首页加载速度", 2, "09:00", "中", true],
    ["更新设计组件文档", 4, "09:30", "低", true],
    ["梳理客户验收流程", 1, "14:00", "中", false, 1],
    ["整理客户反馈", 4, "09:00", "高", false, 2],
    ...[
      "准备演示环境",
      "撰写交互文档",
      "产品原型评审",
      "需求拆分",
      "整理读书卡片",
      "接口联调",
      "设计导航结构",
      "更新个人作品集",
    ].map((t, i) => [t, null, "10:00", "中", true, -i - 1]),
  ].map(([title, p, time, priority, done, d = 0], i) => ({
    id: "t" + i,
    title,
    project: p == null ? "" : "p" + p,
    time,
    priority,
    date: date(d),
    done: done ? date(d) : "",
    body: "",
  }));
  db.bill = [
    ["智能客服首付款", "收入", 12800, 1],
    ["商城开发进度款", "收入", 6000, 2],
    ["品牌站尾款", "收入", 9800, 5],
    ["云服务续费", "支出", 680, 3],
    ["设计工具订阅", "支出", 129, 4],
  ].map(([title, kind, amount, p], i) => ({
    id: "b" + i,
    title,
    kind,
    amount,
    project: "p" + p,
    date:
      month() +
      "-" +
      String(Math.max(1, new Date().getDate() - [18, 9, 1, 15, 5][i])).padStart(
        2,
        "0",
      ),
  }));
  [9900, 15800, 13600, 21900, 18300, 24200].forEach((amount, i) => {
    for (const kind of ["收入", "支出"])
      db.bill.push({
        id: uid(),
        title: kind === "收入" ? "项目回款" : "开发支出",
        date: month(i - 6) + "-15",
        kind,
        amount: kind === "收入" ? amount : 1400 + i * 260,
        project: "",
      });
  });
  db.deal = [
    {
      title: "数字人口播制作平台",
      client: "光影传媒",
      body: "需要管理 20 个数字人形象，支持音频上传、口型同步及长视频合成。",
      days: 20,
      rate: 1350,
      reserve: 15,
      date: date(4),
      id: uid(),
      project: "",
    },
  ];
  db.note = [
    [
      "React 状态管理",
      "前端开发",
      "把可以计算出的状态保留为派生值。多个组件需要相同的数据时，把状态提升到它们最近的公共父组件。",
    ],
    [
      "提示词的结构",
      "人工智能",
      "目标、背景、输入、约束、输出格式。写好示例后，再用一个边界条件检查输出。",
    ],
    [
      "产品设计的留白",
      "设计",
      "先画出内容组，再为组内与组间设定不同间距。把页面缩小，检查焦点是否仍然清晰。",
    ],
    [
      "时间块工作法",
      "效率",
      "把深度工作和碎片事务分开。每天留出 2 个不接收消息的时段，结束后记录下一步行动。",
    ],
    [
      "向量检索的评测",
      "人工智能",
      "准备真实的用户问题和对应片段，记录前五个结果中命中的比例，区分召回和排序问题。",
    ],
    [
      "CSS 容器查询",
      "前端开发",
      "给卡片父级设置 container-type: inline-size，子元素即可根据容器宽度调整布局。",
    ],
    [
      "小项目如何验收",
      "业务",
      "先和客户确认三个核心流程和测试素材，再讨论小细节。每个流程应有明确的输入和可观察结果。",
    ],
    [
      "边缘推理压测",
      "技术",
      "记录同一模型在不同视频路数下的延迟分位数、显存占用和解码掉帧。",
    ],
    [
      "可持续的学习节奏",
      "效率",
      "先动手复现，再写一份给未来自己的说明书。每周回顾一个真实使用场景。",
    ],
    [
      "色彩与层级",
      "设计",
      "一个主色配合中性背景，把更鲜明的颜色留给重要操作。",
    ],
    [
      "接口幂等性",
      "技术",
      "同一操作在重试后应得到相同结果，为写入请求指定唯一操作编号。",
    ],
    [
      "报价前的沟通",
      "业务",
      "确认范围、交付标准、素材责任和后续维护，逐项列出影响工作量的假设。",
    ],
  ].map(([title, tag, body], i) => ({
    id: uid(),
    title,
    tag,
    body,
    date: date(-i * 2),
    fav: i % 4 === 0,
  }));
  db.idea = [
    ["桌面像素小镇", "用一天的专注时间点亮一座城市。"],
    ["AI 报价助手", "从沟通记录中提取功能清单和待确认问题。"],
    ["会旅行的知识卡片", "把读书笔记做成可以寄给朋友的明信片。"],
  ].map(([title, body], i) => ({
    id: uid(),
    title,
    body,
    tag: ["游戏", "AI", "设计"][i],
    date: date(-i),
    fav: false,
  }));
  db.asset = [
    {
      id: uid(),
      title: "MyOS 测试域名",
      kind: "域名",
      url: "https://example.com",
      date: date(6),
      amount: 89,
      body: "示例资产",
    },
  ];
  db.focus = [85, 50, 75, 100, 50, 25, 100, 50, 75, 50, 25, 75, 100, 25].map(
    (minutes, i) => ({ id: uid(), date: date(-i), minutes }),
  );
  for (const type of [...createTypes, "focus"])
    db[type].forEach((t) => (t.sample = true));
  return db;
}
export function download(text, filename, mime = "text/plain") {
  const url = URL.createObjectURL(
    new Blob([text], { type: mime + ";charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export const prompts = [
  "把下面的需求拆成可验收的交付清单，列出关键风险和缺失信息。",
  "将下列笔记整理成摘要、关键词和三道练习题。",
  "复盘以下工作，给出今天的收获和明天最重要的三件事。",
];
