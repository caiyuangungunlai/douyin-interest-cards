import { ACUPOINTS, type Acupoint, type BodySide } from './data'

export interface TapMark {
  x: number
  y: number
  ok: boolean
}

export interface DrawOptions {
  side: BodySide
  /** 揭晓/答对时高亮的穴位 */
  reveal?: Acupoint | null
  /** 本题已点选的标记（百分比坐标） */
  taps?: TapMark[]
  /** 提示时画虚线圈的穴位 */
  hint?: Acupoint | null
  /** 子午流注答对后高亮该经络的已知穴位 */
  highlightMeridian?: string | null
  /** 0-1 脉冲相位 */
  pulse?: number
  /** 是否显示全部穴位 faint 点 */
  showAllPoints?: boolean
}

// 人体轮廓右半边（dx 为距中线距离，y 为百分比），镜像得左半边
const OUTLINE: Array<[number, number]> = [
  [4, 11], [13, 14.5], [20, 16], [24, 24], [27, 40], [29, 50], [30, 55],
  [31, 61], [28, 63.5], [26, 58], [25, 54], [23, 46], [21, 40], [17, 25],
  [14, 36], [16, 46], [17, 56], [16, 68], [15, 78], [13, 91], [15, 97],
  [9, 98], [6, 96], [7, 91], [8, 78], [9, 68], [8, 56], [2, 50],
]

const STARS: Array<[number, number, number]> = (() => {
  const arr: Array<[number, number, number]> = []
  let seed = 42
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
  for (let i = 0; i < 90; i++) arr.push([rnd() * 100, rnd() * 100, 0.5 + rnd() * 1.4])
  return arr
})()

export function drawBody(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  opts: DrawOptions,
) {
  const px = (x: number) => (x / 100) * W
  const py = (y: number) => (y / 100) * H
  const pulse = opts.pulse ?? 0

  ctx.clearRect(0, 0, W, H)

  // 星点
  ctx.fillStyle = 'rgba(255,240,200,0.55)'
  for (const [sx, sy, r] of STARS) {
    ctx.beginPath()
    ctx.arc(px(sx), py(sy), r, 0, Math.PI * 2)
    ctx.fill()
  }

  // 八卦环
  const cx = px(50)
  const cy = py(44)
  const ringR = W * 0.47
  ctx.strokeStyle = 'rgba(242,193,78,0.28)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(cx, cy, ringR * 0.9, 0, Math.PI * 2)
  ctx.stroke()
  // 八组卦线
  ctx.strokeStyle = 'rgba(242,193,78,0.5)'
  ctx.lineWidth = Math.max(1.4, W * 0.006)
  for (let g = 0; g < 8; g++) {
    const ang = (g / 8) * Math.PI * 2 - Math.PI / 2
    for (let line = 0; line < 3; line++) {
      const r = ringR * (0.93 + line * 0.035)
      const half = 0.055
      const broken = (g >> line) % 2 === 0
      const seg = (a0: number, a1: number) => {
        ctx.beginPath()
        ctx.arc(cx, cy, r, ang + a0, ang + a1)
        ctx.stroke()
      }
      if (broken) {
        seg(-half, -half * 0.25)
        seg(half * 0.25, half)
      } else {
        seg(-half, half)
      }
    }
  }

  // 人体轮廓
  const traceOutline = () => {
    const pts: Array<[number, number]> = []
    for (const [dx, y] of OUTLINE) pts.push([50 + dx * 1.12, y])
    pts.push([50, 50])
    for (let i = OUTLINE.length - 1; i >= 0; i--) pts.push([50 - OUTLINE[i][0] * 1.12, OUTLINE[i][1]])
    ctx.beginPath()
    ctx.moveTo(px(pts[0][0]), py(pts[0][1]))
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i]
      const [nx, ny] = pts[(i + 1) % pts.length]
      ctx.quadraticCurveTo(px(x), py(y), px((x + nx) / 2), py((y + ny) / 2))
    }
    ctx.closePath()
  }
  traceOutline()
  ctx.fillStyle = 'rgba(242,193,78,0.10)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,217,122,0.95)'
  ctx.lineWidth = Math.max(1.8, W * 0.009)
  ctx.shadowColor = 'rgba(242,193,78,0.8)'
  ctx.shadowBlur = W * 0.03
  ctx.stroke()
  ctx.shadowBlur = 0

  // 头
  ctx.beginPath()
  ctx.ellipse(cx, py(7), W * 0.085, H * 0.054, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(242,193,78,0.07)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,217,122,0.9)'
  ctx.stroke()
  if (opts.side === 'front') {
    // 面部淡淡五官点线
    ctx.fillStyle = 'rgba(255,217,122,0.65)'
    for (const ex of [46.5, 53.5]) {
      ctx.beginPath()
      ctx.arc(px(ex), py(7.5), Math.max(1, W * 0.006), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.strokeStyle = 'rgba(255,217,122,0.45)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(cx, py(9.6), W * 0.02, Math.PI * 0.15, Math.PI * 0.85)
    ctx.stroke()
  }

  // 经络线（示意）
  const line = (pts: Array<[number, number]>, alpha: number) => {
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(px(x), py(y)) : ctx.lineTo(px(x), py(y))))
    ctx.strokeStyle = `rgba(242,193,78,${alpha})`
    ctx.lineWidth = Math.max(1, W * 0.004)
    ctx.stroke()
  }
  // 任/督中线
  line([[50, 3.5], [50, 15], [50, 27], [50, 38.5], [50, 46]], 0.75)
  if (opts.side === 'back') {
    line([[45, 15], [45, 28], [45, 39], [42, 47], [37.5, 68], [38, 78], [37, 90]], 0.4)
    line([[55, 15], [55, 28], [55, 39], [58, 47], [62.5, 68], [62, 78], [63, 90]], 0.4)
  } else {
    line([[39, 23], [36, 36], [35.5, 56], [35.5, 72], [40, 94]], 0.35)
    line([[61, 23], [64, 36], [64.5, 56], [64.5, 72], [60, 94]], 0.35)
  }
  // 手臂线
  line([[31, 16], [22, 40], [20, 57]], 0.35)
  line([[69, 16], [78, 40], [80, 57]], 0.35)
  // 腿线
  line([[42, 50], [43, 58], [43.5, 85], [40, 96.5]], 0.3)
  line([[58, 50], [57, 58], [56.5, 85], [60, 96.5]], 0.3)

  // 全部穴位 faint 点
  if (opts.showAllPoints !== false) {
    for (const p of ACUPOINTS) {
      if (p.side !== opts.side) continue
      const xs = p.bilateral ? [p.x, 100 - p.x] : [p.x]
      const hl = opts.highlightMeridian && p.meridian === opts.highlightMeridian
      for (const x of xs) {
        ctx.beginPath()
        ctx.arc(px(x), py(p.y), hl ? Math.max(2.4, W * 0.012) : Math.max(1.2, W * 0.006), 0, Math.PI * 2)
        ctx.fillStyle = hl ? 'rgba(255,217,122,1)' : 'rgba(255,217,122,0.5)'
        if (hl) {
          ctx.shadowColor = 'rgba(242,193,78,0.95)'
          ctx.shadowBlur = W * 0.04
        }
        ctx.fill()
        ctx.shadowBlur = 0
      }
    }
  }

  // 提示圈
  if (opts.hint && opts.hint.side === opts.side) {
    const xs = opts.hint.bilateral ? [opts.hint.x, 100 - opts.hint.x] : [opts.hint.x]
    ctx.strokeStyle = 'rgba(120,200,255,0.9)'
    ctx.setLineDash([5, 5])
    ctx.lineWidth = 1.6
    for (const x of xs) {
      ctx.beginPath()
      ctx.arc(px(x), py(opts.hint.y), W * 0.09, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.setLineDash([])
  }

  // 点选标记
  for (const t of opts.taps ?? []) {
    if (t.ok) {
      ctx.strokeStyle = 'rgba(19,193,90,0.95)'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.arc(px(t.x), py(t.y), W * 0.035, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      ctx.strokeStyle = 'rgba(254,44,85,0.95)'
      ctx.lineWidth = 2.2
      const r = W * 0.028
      ctx.beginPath()
      ctx.moveTo(px(t.x) - r, py(t.y) - r)
      ctx.lineTo(px(t.x) + r, py(t.y) + r)
      ctx.moveTo(px(t.x) + r, py(t.y) - r)
      ctx.lineTo(px(t.x) - r, py(t.y) + r)
      ctx.stroke()
    }
  }

  // 揭晓高亮
  if (opts.reveal && opts.reveal.side === opts.side) {
    const xs = opts.reveal.bilateral ? [opts.reveal.x, 100 - opts.reveal.x] : [opts.reveal.x]
    for (const x of xs) {
      const r = W * (0.03 + pulse * 0.035)
      ctx.strokeStyle = `rgba(255,217,122,${1 - pulse * 0.6})`
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.arc(px(x), py(opts.reveal.y), r, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(px(x), py(opts.reveal.y), Math.max(2.6, W * 0.013), 0, Math.PI * 2)
      ctx.fillStyle = '#ffd97a'
      ctx.shadowColor = 'rgba(242,193,78,1)'
      ctx.shadowBlur = W * 0.06
      ctx.fill()
      ctx.shadowBlur = 0
    }
  }
}

/** 点选判定：返回与目标穴位的最小距离（百分比单位，y 轴按人体比例加权） */
export function distanceToPoint(tapX: number, tapY: number, p: Acupoint): number {
  const xs = p.bilateral ? [p.x, 100 - p.x] : [p.x]
  let best = Infinity
  for (const x of xs) {
    const dx = tapX - x
    const dy = (tapY - p.y) * 0.55
    best = Math.min(best, Math.sqrt(dx * dx + dy * dy))
  }
  return best
}

export function directionHint(tapX: number, tapY: number, p: Acupoint): string {
  const xs = p.bilateral ? [p.x, 100 - p.x] : [p.x]
  const tx = xs.reduce((a, b) => (Math.abs(tapX - a) < Math.abs(tapX - b) ? a : b))
  const dx = tx - tapX
  const dy = p.y - tapY
  const parts: string[] = []
  if (Math.abs(dy) > 4) parts.push(dy > 0 ? '再往下' : '再往上')
  if (Math.abs(dx) > 4) parts.push(dx > 0 ? '往右' : '往左')
  if (!parts.length) return '很接近了，就在附近'
  return parts.join('、') + '一点'
}
