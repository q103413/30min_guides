import React, { useRef, useEffect } from "react";
import { useOS, colors } from "./model";
export function Planet({ tags, tag, choose }) {
  const { db } = useOS(),
    ref = useRef();
  useEffect(() => {
    const el = ref.current,
      ctx = el.getContext("2d");
    let moved = false,
      angle = 0,
      lat = -0.2,
      last = 0,
      drag,
      frame;
    const dots = Array.from({ length: 3200 }, (_, i) => {
      const y = i / 1600 - 1,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    });
    const draw = () => {
      const r = 94,
        c = Math.cos(angle),
        s = Math.sin(angle),
        u = Math.cos(lat),
        v = Math.sin(lat);
      ctx.setTransform(2, 0, 0, 2, 250, 233);
      ctx.clearRect(-125, -116.5, 250, 233);
      ctx.strokeStyle = "#809fff66";
      ctx.beginPath();
      ctx.ellipse(0, 0, 122, 36, -0.46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#a6d7ff";
      for (const [x, y, z] of dots) {
        const p = z * c - x * s,
          depth = v * y + p * u;
        ctx.globalAlpha = depth < 0 ? 0.14 : 0.42 + 0.5 * depth;
        const size = depth < 0 ? 1.15 : depth * 1.35 + 1;
        ctx.fillRect((x * c + z * s) * r, (y * u - p * v) * r, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#a488ff99";
      ctx.beginPath();
      const points = tags.slice(0, 9).map((t, i) => {
        const a = angle + i * 2.4;
        return [
          Math.cos(a) * (i % 2 ? 58 : 80),
          Math.sin(a) * (i % 2 ? 60 : 78),
        ];
      });
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.stroke();
      points.forEach(([x, y], i) => {
        const c = colors[i % 6];
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(x, y, tag === tags[i] ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      el.onpointerup = (e) => {
        if (drag && !moved) {
          const b = el.getBoundingClientRect(),
            px = ((e.clientX - b.left) * 250) / b.width - 125,
            py = ((e.clientY - b.top) * 233) / b.height - 116.5;
          const index = points.findIndex(
            ([x, y]) => Math.hypot(x - px, y - py) < 14,
          );
          if (index >= 0) choose(tag === tags[index] ? "" : tags[index]);
        }
        drag = null;
      };
    };
    const loop = (t) => {
      frame = requestAnimationFrame(loop);
      if (t - last > 36 && !drag) {
        angle += 0.009;
        last = t;
        draw();
      }
    };
    draw();
    if (
      db.profile.motion &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      frame = requestAnimationFrame(loop);
    el.onpointerdown = (e) => {
      moved = false;
      drag = e;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (drag) {
        moved = true;
        angle += (e.clientX - drag.clientX) * 0.015;
        lat -= (e.clientY - drag.clientY) * 0.015;
        drag = e;
        draw();
      }
    };
    el.onpointercancel = () => (drag = null);
    return () => cancelAnimationFrame(frame);
  }, [db.profile.motion, tag, JSON.stringify(tags)]);
  return (
    <div className="panel starfield">
      <canvas ref={ref} width="500" height="466" />
      <div>
        <h2>
          {db.note.length} 篇笔记 · {tags.length} 个领域
        </h2>
        <div className="actions">
          <button className={!tag ? "active" : ""} onClick={() => choose("")}>
            全部
          </button>
          {tags.map((t, i) => (
            <button
              className={tag === t ? "active" : ""}
              key={t}
              onClick={() => choose(tag === t ? "" : t)}
            >
              <i style={{ background: colors[i % 6] }} />
              {t} · {db.note.filter((n) => n.tag === t).length}
            </button>
          ))}
        </div>
        <small>拖动旋转星球，在笔记中创建新分类。</small>
      </div>
    </div>
  );
}
