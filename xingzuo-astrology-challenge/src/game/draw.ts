// Canvas 程序绘制：深空星空 + 金色黄道星盘环 + 星座连线示意
import { SIGNS, ELEMENT_COLOR } from "./data";

export interface WheelOptions {
  selected: number | null; // 高亮的星座下标
  pulse?: number; // 0~1 脉冲相位
  showLabels?: boolean;
}

// 确定性伪随机，保证每帧星空位置一致
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function drawWheel(ctx: CanvasRenderingContext2D, w: number, h: number, opts: WheelOptions) {
  const { selected, pulse = 0, showLabels = true } = opts;
  ctx.clearRect(0, 0, w, h);

  // 深空底
  const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.75);
  bg.addColorStop(0, "#12255c");
  bg.addColorStop(0.55, "#0a1633");
  bg.addColorStop(1, "#050b1e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 星点
  const rand = seeded(20261215);
  for (let i = 0; i < 130; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = rand() * 1.5 + 0.4;
    const a = 0.25 + rand() * 0.75;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = rand() > 0.82 ? `rgba(255,217,122,${a})` : `rgba(255,255,255,${a})`;
    ctx.fill();
  }

  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) / 2 - 10;
  const rInner = R * 0.68;
  const seg = (Math.PI * 2) / 12;
  // 白羊座居上，顺时针排布
  const startAngle = -Math.PI / 2 - seg / 2;

  // 选中扇区高亮
  if (selected !== null) {
    const a0 = startAngle + selected * seg;
    const glow = 0.32 + Math.sin(pulse * Math.PI * 2) * 0.12;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a0 + seg);
    ctx.arc(cx, cy, rInner, a0 + seg, a0, true);
    ctx.closePath();
    ctx.fillStyle = `rgba(242,193,78,${glow})`;
    ctx.fill();
  }

  // 外环与内环
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 4, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,193,78,0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,193,78,0.8)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 分隔线 + 符号 + 元素色点
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const a = startAngle + i * seg;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
    ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    ctx.strokeStyle = "rgba(242,193,78,0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const mid = a + seg / 2;
    const rm = (R + rInner) / 2;
    const gx = cx + Math.cos(mid) * rm;
    const gy = cy + Math.sin(mid) * rm;
    const isSel = selected === i;
    ctx.font = `${isSel ? "bold " : ""}${Math.round(R * 0.13)}px sans-serif`;
    ctx.fillStyle = isSel ? "#231a04" : "#ffd97a";
    ctx.fillText(SIGNS[i].glyph, gx, gy - R * 0.035);
    // 元素色点
    ctx.beginPath();
    ctx.arc(gx, gy + R * 0.085, Math.max(2, R * 0.022), 0, Math.PI * 2);
    ctx.fillStyle = ELEMENT_COLOR[SIGNS[i].element];
    ctx.fill();
  }

  // 内圈：选中星座连线示意 / 默认中心星
  if (selected !== null) {
    const sign = SIGNS[selected];
    const box = rInner * 1.35;
    const ox = cx - box / 2;
    const oy = cy - box / 2;
    ctx.beginPath();
    sign.stars.forEach(([px, py], i) => {
      const x = ox + px * box;
      const y = oy + py * box;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "rgba(255,217,122,0.85)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    sign.stars.forEach(([px, py]) => {
      const x = ox + px * box;
      const y = oy + py * box;
      const halo = 5 + Math.sin(pulse * Math.PI * 2) * 1.6;
      ctx.beginPath();
      ctx.arc(x, y, halo, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,217,122,0.22)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = "#fff3cf";
      ctx.fill();
    });
    if (showLabels) {
      ctx.font = `bold ${Math.round(R * 0.14)}px sans-serif`;
      ctx.fillStyle = "#ffd97a";
      ctx.fillText(sign.name, cx, cy + rInner * 0.78);
    }
  } else {
    // 中心八芒星
    const sr = rInner * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 === 0 ? sr : sr * 0.32;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "#f2c14e";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, sr * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3cf";
    ctx.fill();
    if (showLabels) {
      ctx.font = `${Math.round(R * 0.105)}px sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText("黄道十二宫", cx, cy + rInner * 0.72);
    }
  }
}
