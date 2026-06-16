import { useState } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Save,
  Trash2,
  FolderOpen,
  HardDrive,
  Clock,
  AlertCircle,
  CheckCircle2,
  Copy,
  RefreshCw,
  GitCompare,
} from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { LANTERN_TYPES, MATERIAL_TYPES, STORAGE_KEY } from '@/constants';
import { exportSkeletonCSV, exportJSON, downloadFile, buildExportData, exportCompareSkeletonCSV } from '@/utils/export';
import { formatDate, generateName, uid } from '@/utils/format';
import { LanternConfig } from '@/types';

export function ExportPage() {
  const s = useLanternStore();
  const { config, result, compareConfig, compareResult, compareMode, savedConfigs, saveConfig, loadConfig, deleteConfig } = s;
  const isCompare = compareMode === 'compare' && !!compareConfig && !!compareResult;
  const [saveName, setSaveName] = useState(config.name || generateName());
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const doExportCSV = () => {
    if (isCompare) {
      const csv = exportCompareSkeletonCSV(config, result, compareConfig!, compareResult!);
      const dA = config.dimensions;
      const dB = compareConfig!.dimensions;
      const fname = `灯笼骨架_对比_${LANTERN_TYPES[config.type].name}_${dA.topDiameter}x${dA.bottomDiameter}x${dA.height}_vs_${dB.topDiameter}x${dB.bottomDiameter}x${dB.height}.csv`;
      downloadFile(csv, fname, 'text/csv;charset=utf-8-sig');
      showToast('对比 CSV 导出成功（含方案A/方案B/对比分析）');
    } else {
      const csv = exportSkeletonCSV(config, result);
      const fname = `灯笼骨架_${LANTERN_TYPES[config.type].name}_${config.dimensions.topDiameter}x${config.dimensions.bottomDiameter}x${config.dimensions.height}.csv`;
      downloadFile(csv, fname, 'text/csv;charset=utf-8-sig');
      showToast('CSV 导出成功');
    }
  };

  const doExportJSON = () => {
    if (isCompare) {
      const json = exportJSON(config, result, true, compareConfig, compareResult);
      const dA = config.dimensions;
      const dB = compareConfig!.dimensions;
      const fname = `灯笼骨架_对比_${LANTERN_TYPES[config.type].name}_${dA.topDiameter}x${dA.bottomDiameter}x${dA.height}_vs_${dB.topDiameter}x${dB.bottomDiameter}x${dB.height}.json`;
      downloadFile(json, fname, 'application/json');
      showToast('对比 JSON 导出成功（含compareConfig和compareResult）');
    } else {
      const json = exportJSON(config, result);
      const fname = `灯笼骨架_${LANTERN_TYPES[config.type].name}_${Date.now()}.json`;
      downloadFile(json, fname, 'application/json');
      showToast('JSON 导出成功');
    }
  };

  const doCopyJSON = async () => {
    const json = isCompare
      ? exportJSON(config, result, true, compareConfig, compareResult)
      : exportJSON(config, result);
    try {
      await navigator.clipboard.writeText(json);
      showToast(isCompare ? '对比 JSON 已复制到剪贴板' : 'JSON 已复制到剪贴板');
    } catch {
      showToast('复制失败，请手动复制');
    }
  };

  const doSave = () => {
    saveConfig(saveName || generateName());
    showToast('方案已保存到本地');
  };

  const doExportAll = () => {
    const all = {
      exportedAt: Date.now(),
      version: '1.0',
      storageKey: STORAGE_KEY,
      configs: savedConfigs,
      current: config,
    };
    downloadFile(JSON.stringify(all, null, 2), `灯笼方案备份_${formatDate(Date.now()).replace(/[: ]/g, '-')}.json`, 'application/json');
    showToast('全部方案已导出备份');
  };

  const doImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const list: LanternConfig[] = Array.isArray(data) ? data : data.configs || [];
        if (list.length > 0) {
          list.forEach((cfg) => {
            if (cfg && cfg.type && cfg.dimensions) {
              const newCfg: LanternConfig = {
                ...cfg,
                id: uid(),
                createdAt: Date.now(),
              };
              saveConfig(newCfg.name);
            }
          });
          showToast(`成功导入 ${list.length} 个方案`);
        }
      } catch {
        showToast('导入失败：文件格式不正确');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  };

  const typeInfo = LANTERN_TYPES[config.type];
  const matInfo = MATERIAL_TYPES[config.material];

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
          <div className="lantern-card px-5 py-3 flex items-center gap-2 shadow-xl">
            <CheckCircle2 size={18} className="text-lantern-green" />
            <span className="text-sm font-medium text-lantern-brown">{toast}</span>
          </div>
        </div>
      )}

      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <Download size={20} className="text-lantern-gold" /> 导出裁条数据
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1.5">
              {isCompare ? (
                <>
                  对比模式 · 方案A：{typeInfo.name}笼 · {matInfo.name} · ∅{config.dimensions.topDiameter}/
                  {config.dimensions.bottomDiameter}×{config.dimensions.height}cm · 共 {result.grouped.length} 种规格 /{' '}
                  {result.summary.totalCount} 条
                  <br />
                  方案B：{LANTERN_TYPES[compareConfig!.type].name}笼 · {MATERIAL_TYPES[compareConfig!.material].name} · ∅{compareConfig!.dimensions.topDiameter}/
                  {compareConfig!.dimensions.bottomDiameter}×{compareConfig!.dimensions.height}cm · 共 {compareResult!.grouped.length} 种规格 /{' '}
                  {compareResult!.summary.totalCount} 条
                </>
              ) : (
                <>
                  当前方案：{typeInfo.name}笼 · {matInfo.name} · ∅{config.dimensions.topDiameter}/
                  {config.dimensions.bottomDiameter}×{config.dimensions.height}cm · 共 {result.grouped.length} 种规格 /{' '}
                  {result.summary.totalCount} 条
                </>
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            className="group lantern-card !p-6 text-left hover:!border-lantern-red/50"
            onClick={doExportCSV}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0 group-hover:bg-green-100 transition-colors">
                <FileSpreadsheet size={28} className="text-green-700" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold font-serif mb-1 text-lantern-brown group-hover:text-lantern-red transition-colors">
                  {isCompare ? '导出对比 CSV' : '导出 CSV'}
                </h3>
                <p className="text-sm text-lantern-brown/60 leading-relaxed">
                  {isCompare
                    ? '含方案A明细、方案B明细、对比分析三个区段，Excel 可直接打开'
                    : 'Excel 可直接打开，包含明细表、分组表、汇总统计、糊纸尺寸'}
                </p>
                <p className="mt-2 text-xs text-lantern-brown/45 flex items-center gap-1">
                  <AlertCircle size={12} /> {isCompare ? '双方案一文件，匠人一次带走两套裁条表' : '推荐格式，便于打印和审阅'}
                </p>
              </div>
            </div>
          </button>

          <button
            className="group lantern-card !p-6 text-left hover:!border-lantern-gold/50"
            onClick={doExportJSON}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0 group-hover:bg-amber-100 transition-colors">
                <FileJson size={28} className="text-amber-700" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold font-serif mb-1 text-lantern-brown group-hover:text-amber-700 transition-colors">
                  {isCompare ? '导出对比 JSON' : '导出 JSON'}
                </h3>
                <p className="text-sm text-lantern-brown/60 leading-relaxed">
                  {isCompare
                    ? '含 compareConfig、compareResult，便于程序处理或二次导入'
                    : '结构化数据，含完整配置、计算结果，便于程序处理或二次导入'}
                </p>
                <div className="mt-2 flex gap-2">
                  <span
                    className="badge badge-gold text-[11px] cursor-pointer hover:opacity-80"
                    onClick={(e) => {
                      e.stopPropagation();
                      doCopyJSON();
                    }}
                  >
                    <Copy size={11} /> 复制到剪贴板
                  </span>
                </div>
              </div>
            </div>
          </button>

          <div className="lantern-card !p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center flex-shrink-0">
                <Save size={28} className="text-lantern-red" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold font-serif mb-2 text-lantern-brown">保存到本地</h3>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="给方案起个名字..."
                    className="input-field !py-2.5 !text-sm"
                  />
                  <button className="btn-primary !w-full !py-2.5 !text-sm" onClick={doSave}>
                    <HardDrive size={15} /> 保存此方案
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <FolderOpen size={20} className="text-lantern-green" /> 本地已保存方案
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1.5">
              存储在浏览器 LocalStorage（<code className="text-xs bg-lantern-cream px-2 py-0.5 rounded">{STORAGE_KEY}</code>），共 {savedConfigs.length} 个
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="btn-secondary !py-2 !px-4 !text-sm cursor-pointer">
              <RefreshCw size={15} /> 导入备份
              <input type="file" accept="application/json" className="hidden" onChange={doImport} />
            </label>
            <button className="btn-gold !py-2 !px-4 !text-sm" onClick={doExportAll}>
              <Download size={15} /> 导出全部备份
            </button>
          </div>
        </div>

        {savedConfigs.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-lantern-gold/30 rounded-2xl">
            <FolderOpen size={48} className="mx-auto mb-4 text-lantern-gold/40" />
            <p className="text-lantern-brown/60 font-medium mb-1">暂无已保存的方案</p>
            <p className="text-sm text-lantern-brown/40">配置好参数后可在上方保存到本地</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {savedConfigs
              .slice()
              .sort((a, b) => b.createdAt - a.createdAt)
              .map((cfg) => {
                const tInfo = LANTERN_TYPES[cfg.type];
                const mInfo = MATERIAL_TYPES[cfg.material];
                const isCurrent = cfg.id === config.id;
                return (
                  <div
                    key={cfg.id}
                    className={`p-5 rounded-2xl border-2 transition-all ${
                      isCurrent
                        ? 'border-lantern-red/50 bg-gradient-to-br from-lantern-red/5 to-lantern-gold/5'
                        : 'border-lantern-gold/20 bg-white hover:border-lantern-gold/50 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <h4 className="font-bold font-serif text-lantern-brown truncate">{cfg.name}</h4>
                        <p className="text-xs text-lantern-brown/50 mt-0.5 flex items-center gap-1">
                          <Clock size={11} /> {formatDate(cfg.createdAt)}
                        </p>
                      </div>
                      {isCurrent && <span className="badge badge-red">当前</span>}
                    </div>
                    <div className="space-y-1.5 text-sm mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-lantern-brown/60">笼式</span>
                        <span className="badge badge-gold !text-[11px]">{tInfo.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lantern-brown/60">材料</span>
                        <span className="badge badge-green !text-[11px]">{mInfo.name}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lantern-brown/60">尺寸</span>
                        <span className="text-xs font-medium text-lantern-brown">
                          ∅{cfg.dimensions.topDiameter}/{cfg.dimensions.bottomDiameter}×{cfg.dimensions.height}cm
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="flex-1 btn-secondary !py-2 !px-3 !text-xs"
                        onClick={() => {
                          loadConfig(cfg.id);
                          showToast('已载入方案');
                        }}
                      >
                        <FolderOpen size={13} /> 载入
                      </button>
                      <button
                        className="btn-secondary !py-2 !px-3 !text-xs hover:!border-red-300 hover:!text-red-600"
                        onClick={() => {
                          if (confirm(`确定删除方案「${cfg.name}」吗？`)) {
                            deleteConfig(cfg.id);
                            showToast('方案已删除');
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      <section className="lantern-card p-6 md:p-8">
        <h3 className="text-lg font-bold font-serif mb-4 flex items-center gap-2">
          <AlertCircle size={18} className="text-lantern-red" /> 数据说明
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-lantern-cream/50 border border-lantern-gold/20 space-y-2">
            <p className="font-bold text-lantern-brown">📌 关于本地存储</p>
            <ul className="text-lantern-brown/70 space-y-1.5 list-disc list-inside text-xs">
              <li>数据保存在当前浏览器的 LocalStorage 中</li>
              <li>清除浏览器数据会一并删除已保存方案</li>
              <li>建议使用「导出全部备份」定期备份 JSON 文件</li>
              <li>换浏览器/设备时可通过导入备份恢复</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl bg-lantern-cream/50 border border-lantern-gold/20 space-y-2">
            <p className="font-bold text-lantern-brown">📌 关于导出字段</p>
            <ul className="text-lantern-brown/70 space-y-1.5 list-disc list-inside text-xs">
              <li>CSV 适合 Excel/WPS 打开审阅和打印</li>
              <li>JSON 包含完整原始数据，便于程序处理</li>
              <li>长度单位均为厘米(cm)，面积为平方厘米</li>
              <li>所有计算基于近似公式，制作前请复核</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
