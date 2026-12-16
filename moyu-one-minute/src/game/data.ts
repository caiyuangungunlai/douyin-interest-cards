// 摸鱼一分钟也不浪费：工间放松微活动静态数据。娱乐放松定位，不宣称功效。
export interface Move {
  name: string;
  how: string;
  pose: "tilt" | "nod" | "shrug" | "circle" | "stretch" | "side" | "twist" | "up" | "wrist" | "fist" | "push" | "piano" | "far" | "blink" | "eye" | "rest";
}

export interface MoveGroup {
  key: string;
  label: string;
  tagline: string;
  moves: Move[];
}

export const GROUPS: MoveGroup[] = [
  {
    key: "neck",
    label: "颈肩",
    tagline: "脖子肩膀，松一松",
    moves: [
      { name: "左右看窗", how: "慢慢向左看，再慢慢向右看", pose: "tilt" },
      { name: "轻轻点头", how: "下巴轻点一下，再慢慢抬起", pose: "nod" },
      { name: "耸肩放下", how: "双肩轻轻耸起，再一下子放下", pose: "shrug" },
      { name: "肩膀画圈", how: "肩膀小幅画圈，前后各几圈", pose: "circle" },
    ],
  },
  {
    key: "back",
    label: "腰背",
    tagline: "坐直一点，伸个懒腰",
    moves: [
      { name: "坐直伸懒腰", how: "坐直，双手向后轻轻打开", pose: "stretch" },
      { name: "左右侧弯", how: "一手扶椅，身体慢慢向侧边弯", pose: "side" },
      { name: "抱臂转身", how: "双手抱臂，慢慢向左右转身", pose: "twist" },
      { name: "双手上举", how: "双手举过头顶，向上够一够", pose: "up" },
    ],
  },
  {
    key: "wrist",
    label: "手腕",
    tagline: "放下鼠标，活动手指",
    moves: [
      { name: "手腕画圈", how: "双手手腕慢慢画小圈", pose: "wrist" },
      { name: "张开握拳", how: "手指用力张开，再轻轻握拳", pose: "fist" },
      { name: "双掌轻推", how: "双掌相对，轻轻互相推一推", pose: "push" },
      { name: "手指弹琴", how: "十指轮流点动，像弹小钢琴", pose: "piano" },
    ],
  },
  {
    key: "eye",
    label: "眼部",
    tagline: "离开屏幕，看一会儿远处",
    moves: [
      { name: "看远看近", how: "看远处几秒，再看近处几秒", pose: "far" },
      { name: "眨眨眼睛", how: "慢慢眨眼，眼睛轻轻闭一闭", pose: "blink" },
      { name: "眼睛画圈", how: "眼球慢慢画圈，左右各几圈", pose: "eye" },
      { name: "闭眼放空", how: "闭上眼睛，什么都不想一会儿", pose: "rest" },
    ],
  },
];

export const TIPS: string[] = [
  "把脑子里飘着的想法，随手记下来",
  "把待办按重要程度重新排个序",
  "给桌面清出一小块空地",
  "站起来喝口水，再坐回去",
  "把难题拆成最小的第一步",
  "给帮过你的同事说声谢谢",
  "写下今天已经做完的三件小事",
  "关掉一个暂时用不上的窗口",
  "给下午的自己留一张小纸条",
  "把手机扣过去，安静五分钟",
  "想一想：这件事能不能少做一步",
  "整理一下收藏夹，删掉用不上的",
];

export function pickRandom<T>(arr: T[], exclude?: T): T {
  if (arr.length <= 1) return arr[0];
  let item = arr[Math.floor(Math.random() * arr.length)];
  while (exclude !== undefined && item === exclude) {
    item = arr[Math.floor(Math.random() * arr.length)];
  }
  return item;
}

export const TOTAL_SECONDS = 60;
export const MOVE_SECONDS = 15;
