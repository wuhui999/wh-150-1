import { LanternConfig, CalculationResult, SkeletonItem, GroupedItem } from '@/types';
import { LANTERN_TYPES, MATERIAL_TYPES } from '@/constants';
import { round2, formatDate } from './format';

interface ExportData {
  config: LanternConfig;
  result: CalculationResult;
  meta: { exportedAt: number; version: string };
}

export function buildExportData(config: LanternConfig, result: CalculationResult): ExportData {
  return {
    config,
    result,
    meta: { exportedAt: Date.now(), version: '1.0' },
  };
}

export function exportJSON(config: LanternConfig, result: CalculationResult): string {
  return JSON.stringify(buildExportData(config, result), null, 2);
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
