import { useMemo, Fragment } from 'react';
import {
  Calculator,
  Ruler,
  GitCompare,
  TrendingUp,
  Layers,
  Hash,
  Maximize2,
  Minimize2,
  Info,
  FileText,
} from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { SkeletonCategory } from '@/types';
import { LANTERN_TYPES, MATERIAL_TYPES } from '@/constants';
import { formatLength, formatArea, formatPercent } from '@/utils/format';

const CATEGORY_BADGE: Record<SkeletonCategory, { label: string; cls: string }> = {
  topRing: { label: '上圈', cls: 'badge-red' },
  bottomRing: { label: '下圈', cls: 'badge-gold' },
  vertical: { label: '竖筋', cls: 'badge-green' },
  hoop: { label: '横箍', cls: 'badge-blue' },
  diagonal: { label: '斜撑', cls: 'badge-purple' },
};

function StatRow({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-1">
        <span className="stat-label flex items-center gap-1.5">
          <Icon size={14} style={{ color: accent }} /> {label}
        </span>
      </div>
      <div className="stat-value" style={{ color: accent }}>{value}</div>
    </div>
  );
}

function ItemsTable({ title, result }: { title: string; result: ReturnType<typeof useLanternStore.getState>['result'] }) {
  const { items, summary } = result;
  const groupedByCat = useMemo(() => {
    const m = new Map<SkeletonCategory, typeof items>();
    items.forEach((it) => {
      if (!m.has(it.category)) m.set(it.category, []);
      m.get(it.category)!.push(it);
    });
    return m;
  }, [items]);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold font-serif flex items-center gap-2">
        <FileText size={18} className="text-lantern-red" /> {title}
      </h3>
      <div className="overflow-x-auto rounded-xl border border-lantern-gold/20">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>类别</th>
              <th>构件名称</th>
              <th className="num">单条净长</th>
              <th className="num">余量/条</th>
              <th className="num">含余量长</th>
              <th className="num">数量</th>
              <th className="num">小计长度</th>
            </tr>
          </thead>
          <tbody>
            {Array.from(groupedByCat.entries()).map(([cat, list]) => (
              <Fragment key={cat}>
                {list.map((it, idx) => (
                  <tr key={it.id}>
                    {idx === 0 ? (
                      <td rowSpan={list.length} className="align-top">
                        <span className={`badge ${CATEGORY_BADGE[cat].cls}`}>
                          {CATEGORY_BADGE[cat].label}
                        </span>
                      </td>
                    ) : null}
                    <td>{it.name}</td>
                    <td className="num tabular-nums">{formatLength(it.length)}</td>
                    <td className="num tabular-nums text-lantern-brown/60">
                      +{formatLength(it.allowancePerItem)}
                    </td>
                    <td className="num tabular-nums font-medium">
                      {formatLength(it.lengthWithAllowance)}
                    </td>
                    <td className="num tabular-nums">{it.count}</td>
                    <td className="num tabular-nums font-semibold text-lantern-red">
                      {formatLength(it.subtotalWithAllowance)}
                    </td>
                  </tr>
                ))}
                <tr key={`sub-${cat}`} className="subtotal-row">
                  <td colSpan={5}>
                    <span className={`badge ${CATEGORY_BADGE[cat].cls} ml-1`}>
                      {CATEGORY_BADGE[cat].label} 小计
                    </span>
                  </td>
                  <td className="num tabular-nums">
                    {list.reduce((s, i) => s + i.count, 0)}
                  </td>
                  <td className="num tabular-nums">
                    {formatLength(list.reduce((s, i) => s + i.subtotalWithAllowance, 0))}
                  </td>
                </tr>
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5}>合计</td>
              <td className="num tabular-nums text-lantern-red">{summary.totalCount} 条</td>
              <td className="num tabular-nums text-lantern-red">
                {formatLength(summary.totalLengthWithAllowance)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export function CalculatePage() {
  const s = useLanternStore();
  const { config, result, compareMode, compareResult } = s;
  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];

  const twoCol = compareMode === 'compare' && compareResult;

  return (
    <div className="space-y-8">
      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <Calculator size={20} className="text-lantern-gold" />
              计算结果
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1.5">
              {typeInfo.name}笼 · {matInfo.name}骨架 · 上口 {config.dimensions.topDiameter}cm × 下口{' '}
              {config.dimensions.bottomDiameter}cm × 高 {config.dimensions.height}cm
            </p>
          </div>
          {twoCol && (
            <span className="badge badge-red flex items-center gap-1.5">
              <GitCompare size={13} /> 对比模式已启用
            </span>
          )}
        </div>

        <div className={`grid gap-4 ${twoCol ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
          <StatRow icon={Hash} label="总条数" value={<>{result.summary.totalCount}<span className="stat-unit">条</span></>} accent="#C8102E" />
          <StatRow
            icon={Ruler}
            label="含余量总长"
            value={<>{formatLength(result.summary.totalLengthWithAllowance)}<span className="stat-unit hidden sm:inline">≈ {result.summary.totalLengthWithAllowance / 100}m</span></>}
            accent="#D4A574"
          />
          <StatRow icon={TrendingUp} label="接头余量合计" value={<>{formatLength(result.summary.totalAllowance)}<span className="stat-unit">+{formatPercent((result.summary.totalAllowance / result.summary.totalLength) * 100)}</span></>} accent="#2E7D32" />
          <StatRow icon={Layers} label="裁切损耗" value={<>{formatLength(result.summary.cutWasteLength)}<span className="stat-unit">({config.cutWaste}%)</span></>} accent="#1976D2" />
          <StatRow icon={Maximize2} label="最长条" value={<>{formatLength(result.summary.maxLength)}</>} accent="#7B1FA2" />
          <StatRow icon={Minimize2} label="最短条" value={<>{formatLength(result.summary.minLength)}</>} accent="#5D4037" />
          <StatRow icon={Ruler} label="平均条长" value={<>{formatLength(result.summary.avgLength)}</>} accent="#EF6C00" />
          <StatRow
            icon={Info}
            label="最终下料总长"
            value={<>{formatLength(result.summary.finalTotalLength)}<span className="stat-unit">≈ {(result.summary.finalTotalLength / 100).toFixed(2)}m</span></>}
            accent="#C8102E"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ItemsTable title="骨架长度明细 · 方案 A" result={result} />
        {twoCol && compareResult && (
          <ItemsTable title="骨架长度明细 · 方案 B" result={compareResult} />
        )}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lantern-card p-6 md:p-8">
          <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
            <Info size={18} className="text-lantern-gold" /> 算法说明（近似公式）
          </h3>
          <div className="formula-box space-y-2">
            <div>
              <b>多边形边长：</b>对于 N={typeInfo.sides} 边形，直径 D 对应
              <code>边长 = D × sin(π/{typeInfo.sides})</code>
            </div>
            <div>
              <b>圈长度：</b><code>周长 = {typeInfo.sides} × 边长 + {config.ringJointAllowance}cm接头</code>
            </div>
            <div>
              <b>竖筋长度：</b>
              <code>√(h² + ((D下-D上)/2)²) + 2×{config.jointAllowance}cm</code>
            </div>
            <div>
              <b>横箍位置：</b>沿高度线性均匀分布 {config.hoopCount} 道，直径线性插值
            </div>
            <div>
              <b>斜撑长度：</b>
              <code>√(平均边长² + 段高差²) + 2×{config.jointAllowance}cm</code>
            </div>
            <div className="pt-2 mt-2 border-t border-lantern-gold/20 text-lantern-brown/75">
              <b>提示：</b>本计算为理论近似，实际制作中请根据材料特性、工艺经验微调。
            </div>
          </div>
        </div>

        <div className="lantern-card p-6 md:p-8">
          <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
            <FileText size={18} className="text-lantern-green" /> 糊纸展开尺寸（近似）
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <StatRow
              icon={Hash}
              label="展开面数"
              value={<>{result.paperSize.panelCount}<span className="stat-unit">面</span></>}
              accent="#C8102E"
            />
            <StatRow
              icon={Maximize2}
              label="单块高度"
              value={<>{formatLength(result.paperSize.panelHeight)}</>}
              accent="#D4A574"
            />
            <StatRow
              icon={Ruler}
              label="单块上宽"
              value={<>{formatLength(result.paperSize.panelWidthTop)}</>}
              accent="#2E7D32"
            />
            <StatRow
              icon={Ruler}
              label="单块下宽"
              value={<>{formatLength(result.paperSize.panelWidthBottom)}</>}
              accent="#1976D2"
            />
            <StatRow
              icon={Layers}
              label="单块平均宽"
              value={<>{formatLength(result.paperSize.panelWidthAvg)}</>}
              accent="#7B1FA2"
            />
            <StatRow
              icon={Info}
              label="糊纸总面积(近似)"
              value={<>{formatArea(result.paperSize.totalArea)}<span className="stat-unit hidden sm:inline">≈ {(result.paperSize.totalArea / 10000).toFixed(2)}m²</span></>}
              accent="#EF6C00"
            />
          </div>
          <div className="text-xs text-lantern-brown/55 bg-lantern-cream/50 rounded-lg p-3 border border-lantern-gold/15">
            ※ 糊纸建议在计算基础上每边加 1.5~3cm 的搭接余量，按纸张原幅尺寸合理裁切排布。
          </div>
        </div>
      </section>

      {twoCol && compareResult && (
        <section className="lantern-card p-6 md:p-8 page-break-before">
          <h3 className="text-lg font-bold font-serif mb-5 flex items-center gap-2">
            <GitCompare size={18} className="text-lantern-red" /> 方案对比汇总
          </h3>
          <div className="overflow-x-auto rounded-xl border border-lantern-gold/20">
            <table className="data-table">
              <thead>
                <tr>
                  <th>对比项目</th>
                  <th className="num">方案 A</th>
                  <th className="num">方案 B</th>
                  <th className="num">差值 (B - A)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['总条数（条）', result.summary.totalCount, compareResult.summary.totalCount],
                  ['净总长（cm）', result.summary.totalLength, compareResult.summary.totalLength],
                  ['接头余量（cm）', result.summary.totalAllowance, compareResult.summary.totalAllowance],
                  ['含余量总长（cm）', result.summary.totalLengthWithAllowance, compareResult.summary.totalLengthWithAllowance],
                  ['最终下料（cm）', result.summary.finalTotalLength, compareResult.summary.finalTotalLength],
                  ['最长条（cm）', result.summary.maxLength, compareResult.summary.maxLength],
                  ['最短条（cm）', result.summary.minLength, compareResult.summary.minLength],
                  ['平均条长（cm）', result.summary.avgLength, compareResult.summary.avgLength],
                  ['糊纸总面积（cm²）', result.paperSize.totalArea, compareResult.paperSize.totalArea],
                ].map(([label, a, b]) => {
                  const diff = (b as number) - (a as number);
                  return (
                    <tr key={label as string}>
                      <td>{label}</td>
                      <td className="num tabular-nums">{Number(a).toFixed(2)}</td>
                      <td className="num tabular-nums">{Number(b).toFixed(2)}</td>
                      <td className={`num tabular-nums font-semibold ${diff > 0 ? 'text-lantern-red' : diff < 0 ? 'text-lantern-green' : ''}`}>
                        {diff > 0 ? '+' : ''}{diff.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
