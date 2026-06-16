import { useMemo } from 'react';
import { Layout, Eye, Maximize2, Minimize2, Layers, ArrowDown, ArrowRight } from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { LANTERN_TYPES, MATERIAL_TYPES } from '@/constants';
import { formatLength } from '@/utils/format';

function polygonPoints(cx: number, cy: number, r: number, sides: number, rot = -Math.PI / 2) {
  const pts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * 2 * Math.PI) / sides;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function pointsToStr(pts: [number, number][]) {
  return pts.map((p) => `${p[0]},${p[1]}`).join(' ');
}

interface TopViewProps {
  config: ReturnType<typeof useLanternStore.getState>['config'];
}

function TopView({ config }: TopViewProps) {
  const { type, dimensions, hoopCount } = config;
  const sides = LANTERN_TYPES[type].sides;
  const { topDiameter, bottomDiameter } = dimensions;

  const W = 480;
  const H = 480;
  const cx = W / 2;
  const cy = H / 2;
  const pad = 40;
  const maxR = Math.min(W, H) / 2 - pad;
  const topR = (topDiameter / 2);
  const botR = (bottomDiameter / 2);
  const scale = maxR / Math.max(topR, botR);

  const topPts = polygonPoints(cx, cy, topR * scale, sides);
  const botPts = polygonPoints(cx, cy, botR * scale, sides);

  const hoops = [];
  for (let i = 1; i <= hoopCount; i++) {
    const t = i / (hoopCount + 1);
    const d = topDiameter + (bottomDiameter - topDiameter) * t;
    const r = (d / 2) * scale;
    hoops.push({ r, t, d });
  }

  return (
    <div className="diagram-svg p-4">
      <div className="flex items-center justify-between mb-3 px-2">
        <h4 className="font-bold font-serif text-lantern-brown flex items-center gap-2">
          <Eye size={16} className="text-lantern-red" /> 俯视图（正投影）
        </h4>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="badge badge-red">上口</span>
          <span className="badge badge-gold">下口</span>
          <span className="badge badge-blue">横箍</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 500 }}>
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(93,64,55,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />

        <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="rgba(212,165,116,0.3)" strokeDasharray="4 4" />
        <line x1={cx - maxR - 12} y1={cy} x2={cx + maxR + 12} y2={cy} stroke="rgba(93,64,55,0.2)" strokeDasharray="2 3" />
        <line x1={cx} y1={cy - maxR - 12} x2={cx} y2={cy + maxR + 12} stroke="rgba(93,64,55,0.2)" strokeDasharray="2 3" />

        {hoops.map((h, i) => {
          const pts = polygonPoints(cx, cy, h.r, sides);
          return (
            <polygon
              key={i}
              points={pointsToStr(pts)}
              fill="rgba(25,118,210,0.04)"
              stroke="#1976D2"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity={0.75}
            />
          );
        })}

        <polygon
          points={pointsToStr(botPts)}
          fill="rgba(212,165,116,0.1)"
          stroke="#D4A574"
          strokeWidth="2.5"
        />
        <polygon
          points={pointsToStr(topPts)}
          fill="rgba(200,16,46,0.08)"
          stroke="#C8102E"
          strokeWidth="2.5"
        />

        {topPts.map((p, i) => (
          <circle key={`tp${i}`} cx={p[0]} cy={p[1]} r="5" fill="#C8102E" stroke="white" strokeWidth="1.5" />
        ))}
        {botPts.map((p, i) => (
          <circle key={`bp${i}`} cx={p[0]} cy={p[1]} r="4" fill="#D4A574" stroke="white" strokeWidth="1" />
        ))}

        <g fontFamily="'Noto Sans SC', sans-serif" fontSize="11" fill="rgba(93,64,55,0.7)">
          <line x1={cx} y1={cy - topR * scale - 10} x2={cx + topR * scale} y2={cy - topR * scale - 10} stroke="#C8102E" strokeWidth="1" />
          <line x1={cx} y1={cy - topR * scale - 14} x2={cx} y2={cy - topR * scale - 6} stroke="#C8102E" strokeWidth="1" />
          <line x1={cx + topR * scale} y1={cy - topR * scale - 14} x2={cx + topR * scale} y2={cy - topR * scale - 6} stroke="#C8102E" strokeWidth="1" />
          <text x={cx + (topR * scale) / 2} y={cy - topR * scale - 16} textAnchor="middle" fill="#C8102E" fontWeight="600">
            上口 ∅{topDiameter}cm
          </text>

          <line x1={cx - botR * scale} y1={cy + botR * scale + 20} x2={cx} y2={cy + botR * scale + 20} stroke="#D4A574" strokeWidth="1" />
          <line x1={cx - botR * scale} y1={cy + botR * scale + 16} x2={cx - botR * scale} y2={cy + botR * scale + 24} stroke="#D4A574" strokeWidth="1" />
          <line x1={cx} y1={cy + botR * scale + 16} x2={cx} y2={cy + botR * scale + 24} stroke="#D4A574" strokeWidth="1" />
          <text x={cx - (botR * scale) / 2} y={cy + botR * scale + 34} textAnchor="middle" fill="#8b6914" fontWeight="600">
            下口 ∅{bottomDiameter}cm
          </text>

          <text x={W - 10} y={20} textAnchor="end" fill="rgba(93,64,55,0.5)" fontSize="10">
            {sides}边形 · {LANTERN_TYPES[type].name}笼
          </text>
        </g>
      </svg>
    </div>
  );
}

interface SideViewProps {
  config: ReturnType<typeof useLanternStore.getState>['config'];
}

function SideView({ config }: SideViewProps) {
  const { dimensions, hoopCount, hasDiagonal, type } = config;
  const { topDiameter, bottomDiameter, height } = dimensions;
  const sides = LANTERN_TYPES[type].sides;

  const W = 560;
  const H = 480;
  const padL = 90;
  const padR = 40;
  const padT = 50;
  const padB = 60;
  const drawW = W - padL - padR;
  const drawH = H - padT - padB;

  const maxD = Math.max(topDiameter, bottomDiameter);
  const scaleX = drawW / maxD;
  const scaleY = drawH / height;
  const scale = Math.min(scaleX, scaleY) * 0.9;

  const offX = padL + (drawW - maxD * scale) / 2;
  const offY = padT;

  const topR = (topDiameter / 2) * scale;
  const botR = (bottomDiameter / 2) * scale;
  const hPx = height * scale;

  const cxBase = offX + (maxD * scale) / 2;
  const topY = offY;
  const botY = offY + hPx;

  const topLeft: [number, number] = [cxBase - topR, topY];
  const topRight: [number, number] = [cxBase + topR, topY];
  const botLeft: [number, number] = [cxBase - botR, botY];
  const botRight: [number, number] = [cxBase + botR, botY];

  const hoops: { y: number; r: number; t: number; d: number }[] = [];
  for (let i = 1; i <= hoopCount; i++) {
    const t = i / (hoopCount + 1);
    const d = topDiameter + (bottomDiameter - topDiameter) * t;
    const r = (d / 2) * scale;
    const y = topY + t * hPx;
    hoops.push({ y, r, t, d });
  }

  const diagonalPairs: { y1: number; y2: number }[] = [];
  if (hasDiagonal) {
    const ys = [topY, ...hoops.map((h) => h.y), botY];
    for (let i = 0; i < ys.length - 1; i++) {
      diagonalPairs.push({ y1: ys[i], y2: ys[i + 1] });
    }
  }

  function lerpX(y: number, side: -1 | 1): number {
    const t = (y - topY) / (botY - topY);
    const r = topR + (botR - topR) * t;
    return cxBase + side * r;
  }

  return (
    <div className="diagram-svg p-4">
      <div className="flex items-center justify-between mb-3 px-2">
        <h4 className="font-bold font-serif text-lantern-brown flex items-center gap-2">
          <Layers size={16} className="text-lantern-green" /> 侧视图（1/2 剖面示意）
        </h4>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="badge badge-green">竖筋 ×{sides}</span>
          {hoopCount > 0 && <span className="badge badge-blue">横箍 ×{hoopCount}</span>}
          {hasDiagonal && <span className="badge badge-purple">斜撑</span>}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 500 }}>
        <defs>
          <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(93,64,55,0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#grid2)" />

        <line x1={padL - 20} y1={topY} x2={padL - 20} y2={botY} stroke="rgba(93,64,55,0.45)" strokeWidth="1.2" markerStart="url(#arrU)" markerEnd="url(#arrD)" />
        <g fontFamily="'Noto Sans SC', sans-serif" fontSize="11" fill="rgba(93,64,55,0.75)">
          <text x={padL - 26} y={(topY + botY) / 2} textAnchor="end" dominantBaseline="middle" transform={`rotate(-90, ${padL - 26}, ${(topY + botY) / 2})`}>
            高度 {height}cm
          </text>
        </g>

        <line x1={cxBase} y1={botY + 34} x2={cxBase + topR} y2={botY + 34} stroke="#C8102E" strokeWidth="1" />
        <line x1={cxBase} y1={botY + 30} x2={cxBase} y2={botY + 38} stroke="#C8102E" strokeWidth="1" />
        <line x1={cxBase + topR} y1={botY + 30} x2={cxBase + topR} y2={botY + 38} stroke="#C8102E" strokeWidth="1" />

        <line x1={cxBase - botR} y1={botY + 50} x2={cxBase} y2={botY + 50} stroke="#D4A574" strokeWidth="1" />
        <line x1={cxBase - botR} y1={botY + 46} x2={cxBase - botR} y2={botY + 54} stroke="#D4A574" strokeWidth="1" />
        <line x1={cxBase} y1={botY + 46} x2={cxBase} y2={botY + 54} stroke="#D4A574" strokeWidth="1" />

        <g fontFamily="'Noto Sans SC', sans-serif" fontSize="11" fontWeight="600">
          <text x={cxBase + topR / 2} y={botY + 28} textAnchor="middle" fill="#C8102E">上口半径 {topDiameter / 2}cm</text>
          <text x={cxBase - botR / 2} y={botY + 66} textAnchor="middle" fill="#8b6914">下口半径 {bottomDiameter / 2}cm</text>
        </g>

        {hoops.map((h, i) => (
          <g key={i}>
            <line
              x1={cxBase - h.r}
              y1={h.y}
              x2={cxBase + h.r}
              y2={h.y}
              stroke="#1976D2"
              strokeWidth="2"
              strokeDasharray="8 4"
              opacity={0.85}
            />
            <circle cx={cxBase - h.r} cy={h.y} r="3" fill="#1976D2" />
            <circle cx={cxBase + h.r} cy={h.y} r="3" fill="#1976D2" />
            <text
              x={cxBase + h.r + 8}
              y={h.y + 4}
              fill="#1976D2"
              fontSize="10"
              fontFamily="'Noto Sans SC', sans-serif"
            >
              横箍{i + 1} ∅{h.d}cm
            </text>
          </g>
        ))}

        <line x1={topLeft[0]} y1={topLeft[1]} x2={botLeft[0]} y2={botLeft[1]} stroke="#2E7D32" strokeWidth="2.5" />
        <line x1={topRight[0]} y1={topRight[1]} x2={botRight[0]} y2={botRight[1]} stroke="#2E7D32" strokeWidth="2.5" />

        {diagonalPairs.map((dp, i) => {
          const xl1 = lerpX(dp.y1, -1);
          const xr1 = lerpX(dp.y1, 1);
          const xl2 = lerpX(dp.y2, -1);
          const xr2 = lerpX(dp.y2, 1);
          return (
            <g key={`d${i}`} opacity={0.6}>
              <line x1={xl1} y1={dp.y1} x2={xr2} y2={dp.y2} stroke="#7B1FA2" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1={xr1} y1={dp.y1} x2={xl2} y2={dp.y2} stroke="#7B1FA2" strokeWidth="1.5" strokeDasharray="3 3" />
            </g>
          );
        })}

        <line x1={topLeft[0]} y1={topLeft[1]} x2={topRight[0]} y2={topRight[1]} stroke="#C8102E" strokeWidth="3" />
        <line x1={botLeft[0]} y1={botLeft[1]} x2={botRight[0]} y2={botRight[1]} stroke="#D4A574" strokeWidth="3" />

        {[topLeft, topRight, botLeft, botRight].map((p, i) => (
          <circle key={`c${i}`} cx={p[0]} cy={p[1]} r="5" fill={i < 2 ? '#C8102E' : '#D4A574'} stroke="white" strokeWidth="1.5" />
        ))}

        <line x1={cxBase} y1={topY - 16} x2={cxBase} y2={botY + 16} stroke="rgba(93,64,55,0.3)" strokeDasharray="3 3" />
      </svg>
    </div>
  );
}

export function DiagramPage() {
  const s = useLanternStore();
  const { config, compareMode, compareConfig } = s;
  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];

  return (
    <div className="space-y-8">
      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <Layout size={20} className="text-lantern-gold" /> 展开示意图
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1">
              {typeInfo.name}笼 · {matInfo.name} · 上口 ∅{config.dimensions.topDiameter} × 下口 ∅{config.dimensions.bottomDiameter} × 高 {config.dimensions.height}cm
            </p>
          </div>
          <div className="flex gap-2">
            <span className="badge badge-red flex items-center gap-1"><Maximize2 size={12} /> 比例自适应</span>
            <span className="badge badge-gold flex items-center gap-1"><Minimize2 size={12} /> 非等轴</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <TopView config={config} />
          <SideView config={config} />
        </div>
      </section>

      {compareMode === 'compare' && compareConfig && (
        <section className="lantern-card p-6 md:p-8 page-break-before border-2 border-dashed border-lantern-red/30">
          <h2 className="text-xl font-bold font-serif mb-5 flex items-center gap-2 text-lantern-red">
            <Layout size={20} /> 对比方案示意图
          </h2>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <TopView config={compareConfig} />
            <SideView config={compareConfig} />
          </div>
        </section>
      )}

      <section className="lantern-card p-6 md:p-8">
        <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
          <Eye size={18} className="text-lantern-green" /> 图例说明
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
          {[
            { color: '#C8102E', label: '上口', desc: '顶部框架/顶点' },
            { color: '#D4A574', label: '下口', desc: '底部框架/顶点' },
            { color: '#2E7D32', label: '竖筋', desc: `${LANTERN_TYPES[config.type].sides}条主骨架` },
            { color: '#1976D2', label: '横箍', desc: `${config.hoopCount}道加固圈` },
            { color: '#7B1FA2', label: '斜撑', desc: config.hasDiagonal ? '交叉斜撑加固' : '未启用' },
          ].map((it) => (
            <div key={it.label} className="p-3 rounded-xl bg-lantern-cream/50 border border-lantern-gold/20">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-4 h-4 rounded-full" style={{ background: it.color }} />
                <span className="font-bold text-lantern-brown">{it.label}</span>
              </div>
              <p className="text-xs text-lantern-brown/60">{it.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
