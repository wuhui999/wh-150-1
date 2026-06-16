import { useMemo, useState } from 'react';
import { List, Printer, FileText, Layers, TrendingUp, GitCompare, CheckCircle, Scissors } from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { LANTERN_TYPES, MATERIAL_TYPES } from '@/constants';
import { formatLength, formatDate } from '@/utils/format';
import { optimizeCutting, OptimizationResult, BarPlan } from '@/utils/cuttingOptimizer';

interface TableProps {
  title: string;
  result: ReturnType<typeof useLanternStore.getState>['result'];
  config: ReturnType<typeof useLanternStore.getState>['config'];
  tag?: string;
  tagCls?: string;
}

function CutListTable({ title, result, config, tag, tagCls = 'badge-gold' }: TableProps) {
  const { grouped, summary } = result;
  const totalCount = grouped.reduce((s, g) => s + g.count, 0);
  const totalLen = grouped.reduce((s, g) => s + g.totalLength, 0);

  const bambooEstimate = useMemo(() => {
    const stdLen = 200;
    const piecesNeeded: Record<number, number> = {};
    grouped.forEach((g) => {
      if (g.length <= 0) return;
      const per = Math.max(1, Math.floor(stdLen / g.length));
      const sticks = Math.ceil(g.count / per);
      piecesNeeded[Math.ceil(g.length)] = (piecesNeeded[Math.ceil(g.length)] || 0) + sticks;
    });
    const totalSticks = Object.values(piecesNeeded).reduce((s, n) => s + n, 0);
    return { stdLen, piecesNeeded, totalSticks };
  }, [grouped]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold font-serif flex items-center gap-2">
          <List size={18} className="text-lantern-red" /> {title}
          {tag && <span className={`badge ${tagCls} ml-2`}>{tag}</span>}
        </h3>
        <div className="text-sm text-lantern-brown/60">
          共 <b className="text-lantern-red">{grouped.length}</b> 种规格 · <b>{totalCount}</b> 条 · 合计{' '}
          <b className="text-lantern-red">{formatLength(totalLen)}</b>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-lantern-gold/20">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 70 }}>序号</th>
              <th className="num">规格长度 (cm)</th>
              <th className="num">条数</th>
              <th className="num">累计长度 (cm)</th>
              <th>用途 / 包含构件</th>
              <th className="num" style={{ width: 100 }}>
                2米料建议
              </th>
            </tr>
          </thead>
          <tbody>
            {grouped.map((g, i) => {
              const per = g.length > 0 ? Math.max(1, Math.floor(200 / g.length)) : 1;
              const sticks = Math.ceil(g.count / per);
              return (
                <tr key={i}>
                  <td className="text-lantern-brown/50 font-medium">{i + 1}</td>
                  <td className="num tabular-nums font-bold text-lantern-red text-base">
                    {g.length.toFixed(2)}
                  </td>
                  <td className="num tabular-nums">{g.count}</td>
                  <td className="num tabular-nums font-semibold">
                    {g.totalLength.toFixed(2)}
                  </td>
                  <td className="text-sm text-lantern-brown/75">
                    <div className="flex flex-wrap gap-1.5">
                      {g.names.map((n, j) => (
                        <span key={j} className="badge badge-gold !text-[11px] !py-1">
                          {n}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="num tabular-nums text-xs text-lantern-brown/65">
                    {per}根/料 × {sticks}料
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td>合计</td>
              <td className="num tabular-nums text-lantern-brown/60">
                最短 {summary.minLength.toFixed(1)} / 最长 {summary.maxLength.toFixed(1)}
              </td>
              <td className="num tabular-nums text-lantern-red">{totalCount} 条</td>
              <td className="num tabular-nums text-lantern-red">
                {totalLen.toFixed(2)} (≈ {(totalLen / 100).toFixed(2)}m)
              </td>
              <td colSpan={2}>
                <span className="badge badge-green flex items-center gap-1.5 w-fit">
                  <CheckCircle size={12} /> 标准2米竹条约需 {bambooEstimate.totalSticks} 根 · 总耗材 ≈{' '}
                  {(bambooEstimate.totalSticks * 2).toFixed(1)}m
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function OptimizationPlan({
  plan,
  label,
  tagCls = 'badge-red',
}: {
  plan: OptimizationResult;
  label: string;
  tagCls?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h4 className="font-bold font-serif flex items-center gap-2">
          <Scissors size={16} className="text-lantern-gold" /> {label}
        </h4>
        <span className={`badge ${tagCls}`}>{plan.barLength}cm 定尺</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card !p-4">
          <div className="stat-label !text-[12px]">需购料根数</div>
          <div className="stat-value !text-xl text-lantern-red">{plan.totalBars}<span className="stat-unit">根</span></div>
        </div>
        <div className="stat-card !p-4">
          <div className="stat-label !text-[12px]">总用料</div>
          <div className="stat-value !text-xl">{plan.totalUsed}<span className="stat-unit">cm</span></div>
        </div>
        <div className="stat-card !p-4">
          <div className="stat-label !text-[12px]">总余料</div>
          <div className="stat-value !text-xl">{plan.totalWaste}<span className="stat-unit">cm</span></div>
        </div>
        <div className="stat-card !p-4">
          <div className="stat-label !text-[12px]">综合利用率</div>
          <div className="stat-value !text-xl text-lantern-green">{plan.overallUtilization}<span className="stat-unit">%</span></div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-lantern-gold/20">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 60 }}>料号</th>
              <th>切割方案</th>
              <th className="num" style={{ width: 90 }}>已用 (cm)</th>
              <th className="num" style={{ width: 90 }}>余料 (cm)</th>
              <th className="num" style={{ width: 80 }}>利用率</th>
            </tr>
          </thead>
          <tbody>
            {plan.bars.map((bar: BarPlan) => (
              <tr key={bar.index}>
                <td className="text-lantern-brown/50 font-medium">#{bar.index}</td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {bar.cuts.map((c, j) => (
                      <span key={j} className="badge badge-gold !text-[11px] !py-0.5">
                        {c.length.toFixed(1)}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="num tabular-nums font-semibold">{bar.usedLength.toFixed(1)}</td>
                <td className="num tabular-nums text-lantern-brown/65">{bar.wasteLength.toFixed(1)}</td>
                <td className="num tabular-nums">
                  <span className={bar.utilization >= 80 ? 'text-lantern-green font-bold' : bar.utilization >= 50 ? 'text-lantern-brown' : 'text-lantern-red'}>
                    {bar.utilization.toFixed(1)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="formula-box text-sm">
        每刀锯缝/损耗 {plan.kerf}cm · 定尺长度 {plan.barLength}cm · 共 {plan.totalBars} 根料
        {plan.totalBars > 0 && ` · 平均每根余料 ${(plan.totalWaste / plan.totalBars).toFixed(1)}cm`}
      </div>
    </div>
  );
}

export function ListPage() {
  const s = useLanternStore();
  const { config, result, compareMode, compareConfig, compareResult } = s;
  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];
  const [printMode, setPrintMode] = useState(false);
  const [barLength, setBarLength] = useState(200);
  const [kerf, setKerf] = useState(0.2);

  const planA = useMemo(
    () => optimizeCutting(result.grouped, barLength, kerf),
    [result.grouped, barLength, kerf]
  );

  const planB = useMemo(
    () =>
      compareMode === 'compare' && compareResult
        ? optimizeCutting(compareResult.grouped, barLength, kerf)
        : null,
    [compareMode, compareResult, barLength, kerf]
  );

  const doPrint = () => {
    setPrintMode(true);
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintMode(false), 500);
    }, 100);
  };

  return (
    <div className={printMode ? 'print-mode-active' : ''}>
      <div className="print-only mb-6">
        <div className="border-b-2 border-lantern-gold pb-4 mb-6 text-center">
          <h1 className="text-2xl font-bold font-serif text-lantern-brown mb-1">灯笼骨架裁条清单</h1>
          <p className="text-sm text-lantern-brown/70">
            {typeInfo.name}笼 · {matInfo.name}骨架 · 上口 {config.dimensions.topDiameter}cm × 下口{' '}
            {config.dimensions.bottomDiameter}cm × 高度 {config.dimensions.height}cm
          </p>
          <p className="text-xs text-lantern-brown/50 mt-1">
            生成日期：{formatDate(Date.now())}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <section className="lantern-card p-6 md:p-8 no-print">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                <FileText size={20} className="text-lantern-gold" /> 裁条下料清单
              </h2>
              <p className="text-sm text-lantern-brown/60 mt-1.5">
                按最终长度规格分组汇总，便于批量下料裁切
              </p>
            </div>
            <div className="flex items-center gap-3">
              {compareMode === 'compare' && (
                <span className="badge badge-red flex items-center gap-1.5">
                  <GitCompare size={13} /> 双方案对比
                </span>
              )}
              <button className="btn-gold !py-2.5 !px-5" onClick={doPrint}>
                <Printer size={16} /> 打印清单
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
            {[
              { label: '笼式', value: typeInfo.name, icon: Layers, color: '#C8102E' },
              { label: '材料', value: matInfo.name, icon: FileText, color: '#D4A574' },
              {
                label: '尺寸',
                value: `∅${config.dimensions.topDiameter}/${config.dimensions.bottomDiameter}×${config.dimensions.height}cm`,
                icon: TrendingUp,
                color: '#2E7D32',
              },
              {
                label: '规格数/总条数',
                value: `${result.grouped.length} / ${result.summary.totalCount}`,
                icon: List,
                color: '#1976D2',
              },
            ].map((it) => (
              <div key={it.label} className="p-4 rounded-xl bg-lantern-cream/60 border border-lantern-gold/20">
                <div className="flex items-center gap-2 text-xs text-lantern-brown/65 mb-1.5">
                  <it.icon size={13} style={{ color: it.color }} /> {it.label}
                </div>
                <div className="font-bold font-serif text-lantern-brown text-lg">{it.value}</div>
              </div>
            ))}
          </div>
        </section>

        <CutListTable
          title="裁条分组表 · 方案 A"
          result={result}
          config={config}
          tag="主方案"
          tagCls="badge-red"
        />

        {compareMode === 'compare' && compareResult && compareConfig && (
          <div className="page-break-before">
            <CutListTable
              title="裁条分组表 · 方案 B"
              result={compareResult}
              config={compareConfig}
              tag="对比"
              tagCls="badge-blue"
            />
          </div>
        )}

        <section className="lantern-card p-6 md:p-8 no-print">
          <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-lantern-green" /> 材料用量估算
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="stat-card">
              <div className="stat-label">含余量+损耗总长</div>
              <div className="stat-value">
                {formatLength(result.summary.finalTotalLength)}
                <span className="stat-unit">
                  ≈ {(result.summary.finalTotalLength / 100).toFixed(2)}m
                </span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">标准 2 米长材料</div>
              <div className="stat-value">
                ~{Math.ceil(result.summary.finalTotalLength / 200)}
                <span className="stat-unit">根</span>
              </div>
              <p className="text-xs text-lantern-brown/55 mt-2">
                建议加购 10~15% 备用，约 {Math.ceil(Math.ceil(result.summary.finalTotalLength / 200) * 1.15)} 根
              </p>
            </div>
            <div className="stat-card">
              <div className="stat-label">糊纸预估面积</div>
              <div className="stat-value">
                {(result.paperSize.totalArea / 10000).toFixed(2)}
                <span className="stat-unit">m²</span>
              </div>
              <p className="text-xs text-lantern-brown/55 mt-2">
                建议按原幅开料，加 15~25% 搭接余量
              </p>
            </div>
          </div>
        </section>

        <section className="lantern-card p-6 md:p-8 no-print">
          <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
            <Scissors size={18} className="text-lantern-red" /> 下料优化
          </h3>
          <p className="text-sm text-lantern-brown/60 mb-5">
            基于先切最长（First Fit Decreasing）算法，自动规划最优切割方案，减少材料浪费
          </p>

          <div className="flex flex-wrap gap-4 mb-6">
            <div className="input-wrap !gap-2">
              <label className="input-label">定尺长度 (cm)</label>
              <input
                type="number"
                className="input-field !w-32"
                value={barLength}
                min={1}
                step={1}
                onChange={(e) => setBarLength(Number(e.target.value) || 200)}
              />
            </div>
            <div className="input-wrap !gap-2">
              <label className="input-label">每刀锯缝/损耗 (cm)</label>
              <input
                type="number"
                className="input-field !w-32"
                value={kerf}
                min={0}
                step={0.1}
                onChange={(e) => setKerf(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          {planA.totalBars > 0 ? (
            <div className="space-y-8">
              <OptimizationPlan plan={planA} label="方案 A 切割方案" tagCls="badge-red" />

              {compareMode === 'compare' && planB && planB.totalBars > 0 && (
                <div className="pt-4 border-t border-lantern-gold/20">
                  <OptimizationPlan plan={planB} label="方案 B 切割方案" tagCls="badge-blue" />
                </div>
              )}

              {compareMode === 'compare' && planB && planB.totalBars > 0 && (
                <div className="pt-4 border-t border-lantern-gold/20">
                  <h4 className="font-bold font-serif mb-3 flex items-center gap-2">
                    <GitCompare size={16} className="text-lantern-gold" /> 两方案对比
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="stat-card !p-4">
                      <div className="stat-label !text-[12px]">方案 A · 需购</div>
                      <div className="stat-value !text-xl text-lantern-red">
                        {planA.totalBars}<span className="stat-unit">根</span>
                      </div>
                      <div className="text-xs text-lantern-brown/55 mt-1">
                        利用率 {planA.overallUtilization}% · 余料 {planA.totalWaste}cm
                      </div>
                    </div>
                    <div className="stat-card !p-4">
                      <div className="stat-label !text-[12px]">方案 B · 需购</div>
                      <div className="stat-value !text-xl" style={{ color: '#1976D2' }}>
                        {planB.totalBars}<span className="stat-unit">根</span>
                      </div>
                      <div className="text-xs text-lantern-brown/55 mt-1">
                        利用率 {planB.overallUtilization}% · 余料 {planB.totalWaste}cm
                      </div>
                    </div>
                  </div>
                  {planA.totalBars !== planB.totalBars && (
                    <div className="formula-box mt-3 text-sm">
                      方案 {planA.totalBars < planB.totalBars ? 'A' : 'B'} 少用{' '}
                      {Math.abs(planA.totalBars - planB.totalBars)} 根料，
                      节省 {Math.abs(planA.totalWaste - planB.totalWaste).toFixed(1)}cm 余料
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-lantern-brown/50">
              当前规格数据为空，无法生成切割方案
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
