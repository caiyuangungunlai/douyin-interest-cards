// 星座星盘大挑战 · 题库与基础数据（娱乐科普口径）
// 日期范围为通行占星黄道十二宫划分；守护星采用现代通行说法（天蝎冥王星、水瓶天王星、双鱼海王星）。

export type Element = "火" | "土" | "风" | "水";

export interface Sign {
  name: string;
  glyph: string;
  dates: string;
  start: [number, number]; // [月, 日]
  end: [number, number];
  element: Element;
  ruler: string;
  trait: string;
  // 星座连线示意点（0~1 归一化坐标，仅示意，非真实星图）
  stars: Array<[number, number]>;
}

export const SIGNS: Sign[] = [
  { name: "白羊座", glyph: "♈", dates: "3.21–4.19", start: [3, 21], end: [4, 19], element: "火", ruler: "火星", trait: "行动派，开局先冲", stars: [[0.15, 0.7], [0.35, 0.55], [0.55, 0.5], [0.75, 0.35], [0.88, 0.45]] },
  { name: "金牛座", glyph: "♉", dates: "4.20–5.20", start: [4, 20], end: [5, 20], element: "土", ruler: "金星", trait: "稳扎稳打，爱美食", stars: [[0.12, 0.3], [0.3, 0.45], [0.48, 0.55], [0.62, 0.5], [0.8, 0.35], [0.9, 0.2]] },
  { name: "双子座", glyph: "♊", dates: "5.21–6.21", start: [5, 21], end: [6, 21], element: "风", ruler: "水星", trait: "好奇宝宝，点子多", stars: [[0.3, 0.15], [0.32, 0.45], [0.35, 0.8], [0.65, 0.15], [0.68, 0.45], [0.7, 0.8]] },
  { name: "巨蟹座", glyph: "♋", dates: "6.22–7.22", start: [6, 22], end: [7, 22], element: "水", ruler: "月亮", trait: "温柔护家，记性好", stars: [[0.5, 0.15], [0.48, 0.4], [0.35, 0.6], [0.2, 0.85], [0.62, 0.62], [0.8, 0.85]] },
  { name: "狮子座", glyph: "♌", dates: "7.23–8.22", start: [7, 23], end: [8, 22], element: "火", ruler: "太阳", trait: "自带聚光灯", stars: [[0.75, 0.2], [0.6, 0.3], [0.55, 0.45], [0.65, 0.6], [0.45, 0.7], [0.2, 0.75]] },
  { name: "处女座", glyph: "♍", dates: "8.23–9.22", start: [8, 23], end: [9, 22], element: "土", ruler: "水星", trait: "细节控，条理清", stars: [[0.15, 0.25], [0.3, 0.4], [0.45, 0.35], [0.55, 0.55], [0.7, 0.5], [0.85, 0.7]] },
  { name: "天秤座", glyph: "♎", dates: "9.23–10.23", start: [9, 23], end: [10, 23], element: "风", ruler: "金星", trait: "优雅平衡，审美在线", stars: [[0.5, 0.2], [0.3, 0.5], [0.7, 0.5], [0.15, 0.8], [0.85, 0.8]] },
  { name: "天蝎座", glyph: "♏", dates: "10.24–11.22", start: [10, 24], end: [11, 22], element: "水", ruler: "冥王星", trait: "专注深邃，不服输", stars: [[0.15, 0.2], [0.3, 0.35], [0.45, 0.5], [0.6, 0.6], [0.75, 0.62], [0.85, 0.5], [0.88, 0.32]] },
  { name: "射手座", glyph: "♐", dates: "11.23–12.21", start: [11, 23], end: [12, 21], element: "火", ruler: "木星", trait: "爱自由，爱远方", stars: [[0.2, 0.8], [0.4, 0.6], [0.55, 0.45], [0.75, 0.3], [0.88, 0.15], [0.6, 0.65]] },
  { name: "摩羯座", glyph: "♑", dates: "12.22–1.19", start: [12, 22], end: [1, 19], element: "土", ruler: "土星", trait: "目标感强，耐力王", stars: [[0.15, 0.35], [0.35, 0.5], [0.55, 0.45], [0.7, 0.6], [0.85, 0.45]] },
  { name: "水瓶座", glyph: "♒", dates: "1.20–2.18", start: [1, 20], end: [2, 18], element: "风", ruler: "天王星", trait: "想法独特，爱创新", stars: [[0.12, 0.4], [0.3, 0.3], [0.48, 0.42], [0.66, 0.3], [0.85, 0.42]] },
  { name: "双鱼座", glyph: "♓", dates: "2.19–3.20", start: [2, 19], end: [3, 20], element: "水", ruler: "海王星", trait: "浪漫共情，想象力满", stars: [[0.2, 0.2], [0.35, 0.4], [0.5, 0.55], [0.65, 0.4], [0.82, 0.22], [0.68, 0.75]] },
];

export const ELEMENT_COLOR: Record<Element, string> = {
  火: "#ff7a59",
  土: "#e8b34b",
  风: "#7fd4ff",
  水: "#5b8cff",
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function signIndexOfDate(month: number, day: number): number {
  const v = month * 100 + day;
  for (let i = 0; i < SIGNS.length; i++) {
    const s = SIGNS[i];
    const sv = s.start[0] * 100 + s.start[1];
    const ev = s.end[0] * 100 + s.end[1];
    if (sv <= ev) {
      if (v >= sv && v <= ev) return i;
    } else if (v >= sv || v <= ev) {
      return i;
    }
  }
  return 0;
}

// 今日星运签（娱乐）：按日期+星座确定性生成，同一天同一星座结果一致
const LUCKY_COLORS = ["星空金", "深海蓝", "晚霞橙", "薄荷绿", "葡萄紫", "樱花粉", "月光银", "火焰红", "天空蓝", "柠檬黄", "松石绿", "玫瑰金"];
const FORTUNE_LINES = [
  "适合把拖了很久的小事一口气做完",
  "出门走走，灵感在路上",
  "给朋友发条消息，好事在聊天里",
  "今天宜早睡，星星替你值班",
  "把桌面收拾干净，心情跟着亮起来",
  "试试没吃过的口味，小惊喜在等你",
  "适合学习新技能，记性特别好",
  "慢慢来，稳稳的节奏最顺",
  "拍一张天空的照片，留住今天",
  "对自己好一点，买杯喜欢的喝的",
  "适合运动出汗，能量满格",
  "把想法写下来，它会慢慢成真",
];

export interface Fortune {
  color: string;
  number: number;
  line: string;
}

export function todayFortune(signIndex: number): Fortune {
  const now = new Date();
  const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  const h = (seed * 2654435761 + signIndex * 40503) >>> 0;
  return {
    color: LUCKY_COLORS[h % LUCKY_COLORS.length],
    number: (h % 99) + 1,
    line: FORTUNE_LINES[Math.floor(h / 12) % FORTUNE_LINES.length],
  };
}

export interface Question {
  title: string;
  sub: string;
  options: string[];
  answer: string;
  explain: string;
  signIndex: number | null; // 星盘上高亮的星座
}

const DATE_POOL: Array<[number, number]> = [
  [3, 25], [4, 10], [4, 25], [5, 10], [5, 25], [6, 10], [6, 25], [7, 10],
  [7, 25], [8, 10], [8, 25], [9, 10], [9, 25], [10, 10], [10, 25], [11, 10],
  [11, 25], [12, 10], [12, 25], [1, 10], [1, 25], [2, 10], [2, 25], [3, 10],
];

export function makeLevel1(): Question[] {
  return shuffle(DATE_POOL).slice(0, 8).map(([m, d]) => {
    const idx = signIndexOfDate(m, d);
    const sign = SIGNS[idx];
    const near = shuffle([1, 11, 2, 10]).slice(0, 3).map((o) => SIGNS[(idx + o) % 12].name);
    return {
      title: `${m} 月 ${d} 日出生`,
      sub: "是哪一个星座？",
      options: shuffle([sign.name, ...near]),
      answer: sign.name,
      explain: `${sign.name}的日期范围是 ${sign.dates}，${m} 月 ${d} 日正好落在里面。它是${sign.element}象星座，守护星是${sign.ruler}。`,
      signIndex: idx,
    };
  });
}

export function makeLevel2(): Question[] {
  const idxs = shuffle(SIGNS.map((_, i) => i)).slice(0, 8);
  const kinds = shuffle(["element", "ruler", "next", "opposite", "element", "ruler", "next", "opposite"]);
  return idxs.map((idx, i) => {
    const sign = SIGNS[idx];
    const kind = kinds[i];
    if (kind === "element") {
      return {
        title: `${sign.glyph} ${sign.name}`,
        sub: "属于哪一种元素？",
        options: shuffle(["火象", "土象", "风象", "水象"]),
        answer: `${sign.element}象`,
        explain: `四元素各管三个星座：火象白羊、狮子、射手；土象金牛、处女、摩羯；风象双子、天秤、水瓶；水象巨蟹、天蝎、双鱼。${sign.name}是${sign.element}象。`,
        signIndex: idx,
      };
    }
    if (kind === "ruler") {
      const others = shuffle(SIGNS.filter((s) => s.ruler !== sign.ruler).map((s) => s.ruler));
      const opts = shuffle([sign.ruler, ...[...new Set(others)].slice(0, 3)]);
      return {
        title: `${sign.glyph} ${sign.name}`,
        sub: "的守护星是哪一颗？",
        options: opts,
        answer: sign.ruler,
        explain: `${sign.name}的守护星是${sign.ruler}。守护星是占星里给每个星座配的「当家星体」，比如狮子座配太阳、巨蟹座配月亮。`,
        signIndex: idx,
      };
    }
    if (kind === "next") {
      const next = SIGNS[(idx + 1) % 12];
      const opts = shuffle([next.name, SIGNS[(idx + 11) % 12].name, SIGNS[(idx + 2) % 12].name, SIGNS[(idx + 6) % 12].name]);
      return {
        title: `黄道顺序里，${sign.name}之后`,
        sub: "紧接着是哪一个星座？",
        options: opts,
        answer: next.name,
        explain: `黄道十二宫从白羊座开始依次排：白羊、金牛、双子、巨蟹、狮子、处女、天秤、天蝎、射手、摩羯、水瓶、双鱼。${sign.name}的下一位是${next.name}。`,
        signIndex: (idx + 1) % 12,
      };
    }
    const opp = SIGNS[(idx + 6) % 12];
    const opts = shuffle([opp.name, SIGNS[(idx + 3) % 12].name, SIGNS[(idx + 9) % 12].name, SIGNS[(idx + 1) % 12].name]);
    return {
      title: `${sign.name}的对宫`,
      sub: "（星盘上正对面的星座）是？",
      options: opts,
      answer: opp.name,
      explain: `对宫就是在黄道上相隔 180°、正对面的星座。${sign.name}对面是${opp.name}，两者元素相配：${sign.element}象对${opp.element}象。`,
      signIndex: (idx + 6) % 12,
    };
  });
}

const LEVEL3_BANK: Question[] = [
  { title: "黄道十二宫，每一宫占多少度？", sub: "整个黄道一圈是 360°", options: ["30°", "15°", "45°", "60°"], answer: "30°", explain: "360° 平均分给十二宫，每宫正好 30°，所以星座日期大约每月换一个。", signIndex: null },
  { title: "春分点对应哪个星座的起点？", sub: "黄道十二宫从这里开始排", options: ["白羊座", "金牛座", "双鱼座", "摩羯座"], answer: "白羊座", explain: "占星黄道以春分点为 0°，白羊座排第一，所以白羊座的日期从春分前后（3 月 21 日）开始。", signIndex: 0 },
  { title: "哪一组全是火象星座？", sub: "火象一共三个", options: ["白羊、狮子、射手", "白羊、巨蟹、射手", "狮子、天蝎、射手", "白羊、狮子、摩羯"], answer: "白羊、狮子、射手", explain: "火象三星座是白羊、狮子、射手，排在黄道的第 1、5、9 位，正好每隔四个出现一个。", signIndex: 4 },
  { title: "哪一组全是水象星座？", sub: "水象一共三个", options: ["巨蟹、天蝎、双鱼", "巨蟹、天秤、双鱼", "天蝎、射手、双鱼", "巨蟹、天蝎、水瓶"], answer: "巨蟹、天蝎、双鱼", explain: "水象三星座是巨蟹、天蝎、双鱼。水瓶座名字带水，其实是风象，这是最常见的记混点。", signIndex: 3 },
  { title: "水瓶座属于哪一种元素？", sub: "名字带水，但答案不是水", options: ["风象", "水象", "土象", "火象"], answer: "风象", explain: "水瓶座是风象星座，和双子、天秤一组。它的名字来自神话里倒水的人，和元素归属无关。", signIndex: 10 },
  { title: "哪个星座的日期跨了新年？", sub: "从上一年排到下一年", options: ["摩羯座", "射手座", "水瓶座", "双鱼座"], answer: "摩羯座", explain: "摩羯座是 12 月 22 日到 1 月 19 日，十二星座里只有它横跨两个年份。", signIndex: 9 },
  { title: "太阳大约多久沿黄道走完一圈？", sub: "从地球上看太阳的视运动", options: ["一年", "一个月", "一天", "十二年"], answer: "一年", explain: "地球绕太阳公转一周是一年，从地球看，太阳就在黄道十二宫里依次走完一圈，你出生时太阳所在的宫就是你的星座。", signIndex: null },
  { title: "狮子座的守护星是？", sub: "十二星座里最亮的一颗", options: ["太阳", "月亮", "火星", "木星"], answer: "太阳", explain: "狮子座守护星是太阳，巨蟹座守护星是月亮，日月各管一个星座，其余行星大多各管两个。", signIndex: 4 },
  { title: "天秤座的对宫是？", sub: "星盘上正对面的星座", options: ["白羊座", "金牛座", "天蝎座", "双鱼座"], answer: "白羊座", explain: "天秤座对面是白羊座，一个讲平衡协调，一个讲行动冲锋，正好是一对互补的对宫。", signIndex: 0 },
  { title: "「基本宫」指的是哪一组？", sub: "每季开始的星座", options: ["白羊、巨蟹、天秤、摩羯", "金牛、狮子、天蝎、水瓶", "双子、处女、射手、双鱼", "白羊、金牛、双子、巨蟹"], answer: "白羊、巨蟹、天秤、摩羯", explain: "基本宫是四季开头的星座：春分白羊、夏至巨蟹、秋分天秤、冬至摩羯。另外两组分别是固定宫和变动宫。", signIndex: 6 },
  { title: "黄道带指的是什么？", sub: "天文学小知识", options: ["太阳视运动路径附近的带状区域", "银河最亮的一条带子", "月亮绕地球的轨道", "北极星周围的星区"], answer: "太阳视运动路径附近的带状区域", explain: "黄道是太阳在天球上的视运动路径，它附近的带状区域叫黄道带，十二星座就分布在这条带上，日月行星也都在这附近活动。", signIndex: null },
  { title: "为什么占星日期和真实星空位置渐渐对不上？", sub: "一个天文学现象", options: ["岁差让春分点缓慢移动", "星座自己会走路", "地球自转变快了", "太阳变大了"], answer: "岁差让春分点缓慢移动", explain: "地轴像陀螺一样缓慢摆动，春分点每约 72 年移动 1°，两千多年下来累积约一个星座的偏差，这叫岁差。所以占星星座和天文星座位置已不完全重合。", signIndex: null },
];

export function makeLevel3(): Question[] {
  return shuffle(LEVEL3_BANK).slice(0, 8).map((q) => ({ ...q, options: shuffle(q.options) }));
}

export function makeQuestions(level: number): Question[] {
  if (level === 1) return makeLevel1();
  if (level === 2) return makeLevel2();
  return makeLevel3();
}
