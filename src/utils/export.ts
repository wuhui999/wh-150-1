import { LanternConfig, CalculationResult, SkeletonItem, GroupedItem } from '@/types';
import { LANTERN_TYPES, MATERIAL_TYPES } from '@/constants';
import { round2, formatDate } from './format';

interface ExportData {
  config: LanternConfig;
  result: CalculationResult;
  meta: { exportedAt: number; version: string };
  compareMode?: boolean;
  compareConfig?: LanternConfig | null;
  compareResult?: CalculationResult | null;
}

export function buildExportData(
  config: LanternConfig,
  result: CalculationResult,
  compareMode: boolean = false,
  compareConfig: LanternConfig | null = null,
  compareResult: CalculationResult | null = null
): ExportData {
  const data: ExportData = {
    config,
    result,
    meta: { exportedAt: Date.now(), version: '1.0' },
  };
  if (compareMode) {
    data.compareMode = true;
    data.compareConfig = compareConfig;
    data.compareResult = compareResult;
  }
  return data;
}

export function exportJSON(
  config: LanternConfig,
  result: CalculationResult,
  compareMode: boolean = false,
  compareConfig: LanternConfig | null = null,
  compareResult: CalculationResult | null = null
): string {
  return JSON.stringify(buildExportData(config, result, compareMode, compareConfig, compareResult), null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function csvEscape(v: string | number): string {
  const s = String(v ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function categoryLabel(c: string): string {
  const map: Record<string, string> = {
    topRing: '上圈',
    bottomRing: '下圈',
    vertical: '竖筋',
    hoop: '横箍',
    diagonal: '斜撑',
  };
  return map[c] || c;
}

function buildPlanCSV(
  config: LanternConfig,
  result: CalculationResult,
  planLabel: string,
  planTag: string
): string[] {
  const lines: string[] = [];
  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];

  lines.push(`# ===== ${planLabel} (${planTag}) =====`);
  lines.push(`# 方案标识,${planTag}`);
  lines.push(`# 笼式,${typeInfo.name}(${config.type})`);
  lines.push(`# 材料,${matInfo.name}`);
  lines.push(
    `# 尺寸,上口${config.dimensions.topDiameter}cm x 下口${config.dimensions.bottomDiameter}cm x 高度${config.dimensions.height}cm x ${matInfo.thicknessLabel}${config.dimensions.thickness}${matInfo.thicknessUnit}`
  );
  lines.push(`# 接头余量(直条),${config.jointAllowance}cm/条`);
  lines.push(`# 接头余量(圈),${config.ringJointAllowance}cm/圈`);
  lines.push(`# 裁切损耗,${config.cutWaste}%`);
  lines.push('');

  lines.push(`--- ${planTag} · 一、骨架明细 ---`);
  lines.push(['序号', '类别', '名称', '单条净长(cm)', '单条含余量(cm)', '余量/条(cm)', '数量', '净小计(cm)', '含余量小计(cm)'].join(','));
  result.items.forEach((it, i) => {
    lines.push(
      [
        i + 1,
        categoryLabel(it.category),
        csvEscape(it.name),
        it.length,
        it.lengthWithAllowance,
        it.allowancePerItem,
        it.count,
        it.subtotal,
        it.subtotalWithAllowance,
      ].join(',')
    );
  });
  lines.push('');

  lines.push(`--- ${planTag} · 二、按长度分组裁条 ---`);
  lines.push(['序号', '规格长度(cm)', '条数', '累计长度(cm)', '包含构件'].join(','));
  result.grouped.forEach((g, i) => {
    lines.push([i + 1, g.length, g.count, g.totalLength, csvEscape(g.names.join(' / '))].join(','));
  });
  lines.push('');

  lines.push(`--- ${planTag} · 三、汇总统计 ---`);
  lines.push(['项目', '数值', '单位'].join(','));
  lines.push(['总条数', result.summary.totalCount, '条'].join(','));
  lines.push(['净总长', result.summary.totalLength, 'cm'].join(','));
  lines.push(['接头余量合计', result.summary.totalAllowance, 'cm'].join(','));
  lines.push(['含余量总长', result.summary.totalLengthWithAllowance, 'cm'].join(','));
  lines.push([`裁切损耗(${config.cutWaste}%)`, result.summary.cutWasteLength, 'cm'].join(','));
  lines.push(['最终下料总长', result.summary.finalTotalLength, 'cm'].join(','));
  lines.push(['最长条', result.summary.maxLength, 'cm'].join(','));
  lines.push(['最短条', result.summary.minLength, 'cm'].join(','));
  lines.push(['平均条长', result.summary.avgLength, 'cm'].join(','));
  lines.push('');

  lines.push(`--- ${planTag} · 四、糊纸尺寸 ---`);
  lines.push(['项目', '数值', '单位'].join(','));
  lines.push(['面数', result.paperSize.panelCount, '面'].join(','));
  lines.push(['单面上口宽', result.paperSize.panelWidthTop, 'cm'].join(','));
  lines.push(['单面下口宽', result.paperSize.panelWidthBottom, 'cm'].join(','));
  lines.push(['单面平均宽', result.paperSize.panelWidthAvg, 'cm'].join(','));
  lines.push(['单面高度', result.paperSize.panelHeight, 'cm'].join(','));
  lines.push(['糊纸总面积(近似)', result.paperSize.totalArea, 'cm²'].join(','));
  lines.push('');

  return lines;
}

export function exportSkeletonCSV(config: LanternConfig, result: CalculationResult): string {
  const lines: string[] = [];
  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];

  lines.push('# 灯笼骨架裁条明细表');
  lines.push(`# 导出时间,${formatDate(Date.now())}`);
  lines.push(`# 笼式,${typeInfo.name}(${config.type})`);
  lines.push(`# 材料,${matInfo.name}`);
  lines.push(
    `# 尺寸,上口${config.dimensions.topDiameter}cm x 下口${config.dimensions.bottomDiameter}cm x 高度${config.dimensions.height}cm x ${matInfo.thicknessLabel}${config.dimensions.thickness}${matInfo.thicknessUnit}`
  );
  lines.push(`# 接头余量(直条),${config.jointAllowance}cm/条`);
  lines.push(`# 接头余量(圈),${config.ringJointAllowance}cm/圈`);
  lines.push(`# 裁切损耗,${config.cutWaste}%`);
  lines.push('');

  lines.push('=== 一、骨架明细 ===');
  lines.push(['序号', '类别', '名称', '单条净长(cm)', '单条含余量(cm)', '余量/条(cm)', '数量', '净小计(cm)', '含余量小计(cm)'].join(','));
  result.items.forEach((it, i) => {
    lines.push(
      [
        i + 1,
        categoryLabel(it.category),
        csvEscape(it.name),
        it.length,
        it.lengthWithAllowance,
        it.allowancePerItem,
        it.count,
        it.subtotal,
        it.subtotalWithAllowance,
      ].join(',')
    );
  });
  lines.push('');

  lines.push('=== 二、按长度分组裁条 ===');
  lines.push(['序号', '规格长度(cm)', '条数', '累计长度(cm)', '包含构件'].join(','));
  result.grouped.forEach((g, i) => {
    lines.push([i + 1, g.length, g.count, g.totalLength, csvEscape(g.names.join(' / '))].join(','));
  });
  lines.push('');

  lines.push('=== 三、汇总统计 ===');
  lines.push(['项目', '数值', '单位'].join(','));
  lines.push(['总条数', result.summary.totalCount, '条'].join(','));
  lines.push(['净总长', result.summary.totalLength, 'cm'].join(','));
  lines.push(['接头余量合计', result.summary.totalAllowance, 'cm'].join(','));
  lines.push(['含余量总长', result.summary.totalLengthWithAllowance, 'cm'].join(','));
  lines.push([`裁切损耗(${config.cutWaste}%)`, result.summary.cutWasteLength, 'cm'].join(','));
  lines.push(['最终下料总长', result.summary.finalTotalLength, 'cm'].join(','));
  lines.push(['最长条', result.summary.maxLength, 'cm'].join(','));
  lines.push(['最短条', result.summary.minLength, 'cm'].join(','));
  lines.push(['平均条长', result.summary.avgLength, 'cm'].join(','));
  lines.push('');

  lines.push('=== 四、糊纸尺寸 ===');
  lines.push(['项目', '数值', '单位'].join(','));
  lines.push(['面数', result.paperSize.panelCount, '面'].join(','));
  lines.push(['单面上口宽', result.paperSize.panelWidthTop, 'cm'].join(','));
  lines.push(['单面下口宽', result.paperSize.panelWidthBottom, 'cm'].join(','));
  lines.push(['单面平均宽', result.paperSize.panelWidthAvg, 'cm'].join(','));
  lines.push(['单面高度', result.paperSize.panelHeight, 'cm'].join(','));
  lines.push(['糊纸总面积(近似)', result.paperSize.totalArea, 'cm²'].join(','));

  return lines.join('\r\n');
}

export function exportCompareSkeletonCSV(
  configA: LanternConfig,
  resultA: CalculationResult,
  configB: LanternConfig,
  resultB: CalculationResult
): string {
  const lines: string[] = [];
  const typeInfoA = LANTERN_TYPES[configA.type];
  const matInfoA = MATERIAL_TYPES[configA.material];
  const typeInfoB = LANTERN_TYPES[configB.type];
  const matInfoB = MATERIAL_TYPES[configB.material];

  lines.push('# 灯笼骨架裁条明细表 · 双方案对比版');
  lines.push(`# 导出时间,${formatDate(Date.now())}`);
  lines.push('');
  lines.push('##############################');
  lines.push('# 方案 A (主方案) 基本信息');
  lines.push('##############################');
  lines.push(`# 笼式,${typeInfoA.name}(${configA.type})`);
  lines.push(`# 材料,${matInfoA.name}`);
  lines.push(
    `# 尺寸,上口${configA.dimensions.topDiameter}cm x 下口${configA.dimensions.bottomDiameter}cm x 高度${configA.dimensions.height}cm`
  );
  lines.push('');
  lines.push('##############################');
  lines.push('# 方案 B (对比方案) 基本信息');
  lines.push('##############################');
  lines.push(`# 笼式,${typeInfoB.name}(${configB.type})`);
  lines.push(`# 材料,${matInfoB.name}`);
  lines.push(
    `# 尺寸,上口${configB.dimensions.topDiameter}cm x 下口${configB.dimensions.bottomDiameter}cm x 高度${configB.dimensions.height}cm`
  );
  lines.push('');
  lines.push('============================================================');
  lines.push('提示：CSV 在 Excel 中按区段分列，方案A / 方案B / 对比分析三个部分');
  lines.push('============================================================');
  lines.push('');

  lines.push('>>>>>>>>>> 方案 A 区段 · 主方案 <<<<<<<<<<');
  lines.push('');
  lines.push(...buildPlanCSV(configA, resultA, '主方案', '方案A'));

  lines.push('>>>>>>>>>> 方案 B 区段 · 对比方案 <<<<<<<<<<');
  lines.push('');
  lines.push(...buildPlanCSV(configB, resultB, '对比方案', '方案B'));

  lines.push('>>>>>>>>>> 双方案对比分析区段 <<<<<<<<<<');
  lines.push('');
  lines.push('=== 汇总指标对比 ===');
  lines.push(['对比项目', '方案A数值', '方案A单位', '方案B数值', '方案B单位', '差值(B-A)', '单位', '变化幅度'].join(','));

  const compareItems: Array<{ label: string; a: number; b: number; unit: string; precision?: number }> = [
    { label: '总条数', a: resultA.summary.totalCount, b: resultB.summary.totalCount, unit: '条', precision: 0 },
    { label: '净总长', a: resultA.summary.totalLength, b: resultB.summary.totalLength, unit: 'cm', precision: 2 },
    { label: '接头余量合计', a: resultA.summary.totalAllowance, b: resultB.summary.totalAllowance, unit: 'cm', precision: 2 },
    { label: '含余量总长', a: resultA.summary.totalLengthWithAllowance, b: resultB.summary.totalLengthWithAllowance, unit: 'cm', precision: 2 },
    { label: '裁切损耗', a: resultA.summary.cutWasteLength, b: resultB.summary.cutWasteLength, unit: 'cm', precision: 2 },
    { label: '最终下料总长', a: resultA.summary.finalTotalLength, b: resultB.summary.finalTotalLength, unit: 'cm', precision: 2 },
    { label: '最长条', a: resultA.summary.maxLength, b: resultB.summary.maxLength, unit: 'cm', precision: 2 },
    { label: '最短条', a: resultA.summary.minLength, b: resultB.summary.minLength, unit: 'cm', precision: 2 },
    { label: '平均条长', a: resultA.summary.avgLength, b: resultB.summary.avgLength, unit: 'cm', precision: 2 },
    { label: '糊纸总面积', a: resultA.paperSize.totalArea, b: resultB.paperSize.totalArea, unit: 'cm²', precision: 2 },
    { label: '规格种类数', a: resultA.grouped.length, b: resultB.grouped.length, unit: '种', precision: 0 },
  ];

  compareItems.forEach((it) => {
    const prec = it.precision ?? 2;
    const diff = it.b - it.a;
    const pct = it.a !== 0 ? ((diff / it.a) * 100).toFixed(1) + '%' : '-';
    lines.push(
      [
        it.label,
        it.a.toFixed(prec),
        it.unit,
        it.b.toFixed(prec),
        it.unit,
        (diff > 0 ? '+' : '') + diff.toFixed(prec),
        it.unit,
        pct,
      ].join(',')
    );
  });
  lines.push('');

  lines.push('=== 尺寸对比 ===');
  lines.push(['尺寸项', '方案A(cm)', '方案B(cm)', '差值(B-A)(cm)', '变化幅度'].join(','));
  const dimItems: Array<{ label: string; a: number; b: number }> = [
    { label: '上口直径', a: configA.dimensions.topDiameter, b: configB.dimensions.topDiameter },
    { label: '下口直径', a: configA.dimensions.bottomDiameter, b: configB.dimensions.bottomDiameter },
    { label: '高度', a: configA.dimensions.height, b: configB.dimensions.height },
    { label: '厚度', a: configA.dimensions.thickness, b: configB.dimensions.thickness },
  ];
  dimItems.forEach((it) => {
    const diff = it.b - it.a;
    const pct = it.a !== 0 ? ((diff / it.a) * 100).toFixed(1) + '%' : '-';
    lines.push(
      [
        it.label,
        it.a.toFixed(1),
        it.b.toFixed(1),
        (diff > 0 ? '+' : '') + diff.toFixed(1),
        pct,
      ].join(',')
    );
  });
  lines.push('');

  lines.push('=== 分组规格长度对照 ===');
  lines.push('说明：按长度对齐展示两方案中相同/相近的规格条数对照');
  lines.push(['规格长度(cm)', '方案A条数', '方案B条数', '条数差(B-A)', '备注'].join(','));

  const lenMapA = new Map<number, number>();
  resultA.grouped.forEach((g) => lenMapA.set(Math.round(g.length * 100) / 100, g.count));
  const lenMapB = new Map<number, number>();
  resultB.grouped.forEach((g) => lenMapB.set(Math.round(g.length * 100) / 100, g.count));
  const allLens = Array.from(new Set([...lenMapA.keys(), ...lenMapB.keys()])).sort((x, y) => x - y);

  allLens.forEach((len) => {
    const cntA = lenMapA.get(len) ?? 0;
    const cntB = lenMapB.get(len) ?? 0;
    const diff = cntB - cntA;
    let remark = '';
    if (cntA > 0 && cntB === 0) remark = '仅方案A有';
    else if (cntA === 0 && cntB > 0) remark = '仅方案B有';
    else remark = '两方案共有';
    lines.push(
      [
        len.toFixed(2),
        cntA,
        cntB,
        (diff > 0 ? '+' : '') + diff,
        remark,
      ].join(',')
    );
  });
  lines.push('');

  lines.push('=== 结论建议 ===');
  const saveBars = Math.ceil(resultB.summary.finalTotalLength / 200) - Math.ceil(resultA.summary.finalTotalLength / 200);
  const saveArea = ((resultB.paperSize.totalArea - resultA.paperSize.totalArea) / 10000).toFixed(2);
  lines.push(['建议项', '说明'].join(','));
  if (saveBars === 0) {
    lines.push(['2米竹料使用量', `两方案相同，均约 ${Math.ceil(resultA.summary.finalTotalLength / 200)} 根`].join(','));
  } else if (saveBars < 0) {
    lines.push(['2米竹料使用量', `方案A更省，少用 ${Math.abs(saveBars)} 根；方案B约需 ${Math.ceil(resultB.summary.finalTotalLength / 200)} 根，方案A约需 ${Math.ceil(resultA.summary.finalTotalLength / 200)} 根`].join(','));
  } else {
    lines.push(['2米竹料使用量', `方案B更省，少用 ${saveBars} 根；方案A约需 ${Math.ceil(resultA.summary.finalTotalLength / 200)} 根，方案B约需 ${Math.ceil(resultB.summary.finalTotalLength / 200)} 根`].join(','));
  }
  const areaNum = parseFloat(saveArea);
  if (areaNum === 0) {
    lines.push(['糊纸面积', `两方案相同，均约 ${(resultA.paperSize.totalArea / 10000).toFixed(2)} m²`].join(','));
  } else if (areaNum < 0) {
    lines.push(['糊纸面积', `方案A更省，省 ${Math.abs(areaNum).toFixed(2)} m²`].join(','));
  } else {
    lines.push(['糊纸面积', `方案B更省，省 ${areaNum.toFixed(2)} m²`].join(','));
  }
  lines.push(['综合建议', '请根据实际材料库存、工期要求、外观效果综合选择方案'].join(','));

  return lines.join('\r\n');
}
