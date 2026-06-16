import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CircleDot,
  CircleDashed,
  Maximize2,
  Ruler,
  ArrowRight,
  GitCompare,
  ToggleLeft,
  ToggleRight,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { LanternTypeCard } from '@/components/form/LanternTypeCard';
import { MaterialSelector } from '@/components/form/MaterialSelector';
import { NumberInput } from '@/components/form/NumberInput';
import { validateDimensions } from '@/utils/validation';
import { MATERIAL_TYPES, LANTERN_TYPES } from '@/constants';

export function TypePage() {
  const navigate = useNavigate();
  const s = useLanternStore();

  const validation = useMemo(
    () => validateDimensions(s.config.dimensions, s.config.type, s.config.material),
    [s.config.dimensions, s.config.type, s.config.material]
  );
  const compareValidation = useMemo(() => {
    if (!s.compareConfig) return null;
    return validateDimensions(s.compareConfig.dimensions, s.compareConfig.type, s.compareConfig.material);
  }, [s.compareConfig]);

  const matInfo = MATERIAL_TYPES[s.config.material];

  const goNext = () => {
    s.setCurrentStep(1);
    navigate('/calculate');
  };

  return (
    <div className="space-y-8">
      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <Sparkles size={20} className="text-lantern-gold" />
              选择笼式类型
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1">选择您要制作的灯笼形状</p>
          </div>
          <span className="badge badge-gold">
            当前：<b>{LANTERN_TYPES[s.config.type].name}</b>
          </span>
        </div>
        <LanternTypeCard value={s.config.type} onChange={(t) => s.setType(t)} />
      </section>

      <section className="lantern-card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold font-serif flex items-center gap-2">
              <Settings2 size={20} className="text-lantern-gold" />
              选择骨架材料
            </h2>
            <p className="text-sm text-lantern-brown/60 mt-1">不同材料影响接头余量设置</p>
          </div>
          <span className="badge badge-blue">
            当前：<b>{matInfo.name}</b>
          </span>
        </div>
        <MaterialSelector value={s.config.material} onChange={(m) => s.setMaterial(m)} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="lantern-card p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold font-serif flex items-center gap-2">
                <Ruler size={20} className="text-lantern-red" />
                输入尺寸
              </h2>
              <p className="text-sm text-lantern-brown/60 mt-1">单位：{validation.errors.thickness ? '' : matInfo.thicknessUnit}</p>
            </div>
            <button
              className="btn-secondary !py-2 !px-4 !text-sm"
              onClick={() => s.toggleCompareMode()}
            >
              {s.compareMode === 'single' ? (
                <>
                  <GitCompare size={16} /> 开启方案对比
                  <ToggleLeft size={18} className="text-lantern-brown/50" />
                </>
              ) : (
                <>
                  <GitCompare size={16} /> 已开启对比
                  <ToggleRight size={18} className="text-lantern-red" />
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NumberInput
              label="上口直径"
              field="topDiameter"
              icon={<CircleDot size={14} className="text-lantern-red" />}
              value={s.config.dimensions.topDiameter}
              onChange={(v) => s.setDimensions({ topDiameter: v })}
              error={validation.errors.topDiameter}
              hint="灯笼顶部外直径"
            />
            <NumberInput
              label="下口直径"
              field="bottomDiameter"
              icon={<CircleDashed size={14} className="text-lantern-gold" />}
              value={s.config.dimensions.bottomDiameter}
              onChange={(v) => s.setDimensions({ bottomDiameter: v })}
              error={validation.errors.bottomDiameter}
              hint="灯笼底部外直径"
            />
            <NumberInput
              label="灯笼高度"
              field="height"
              icon={<Maximize2 size={14} className="text-lantern-green" />}
              value={s.config.dimensions.height}
              onChange={(v) => s.setDimensions({ height: v })}
              error={validation.errors.height}
              hint="上下口之间的垂直距离"
            />
            <NumberInput
              label={matInfo.thicknessLabel}
              field="thickness"
              icon={<Ruler size={14} className="text-blue-600" />}
              value={s.config.dimensions.thickness}
              onChange={(v) => s.setDimensions({ thickness: v })}
              error={validation.errors.thickness}
              hint={`${matInfo.name}直径/粗细`}
            />
          </div>

          <div className="mt-6 pt-5 border-t border-lantern-gold/20">
            <h4 className="text-sm font-bold text-lantern-brown/80 mb-3">工艺参数</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="input-wrap">
                <label className="input-label">接头余量（直条）</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={s.config.jointAllowance}
                    onChange={(e) =>
                      s.setConfigPartial({ jointAllowance: parseFloat(e.target.value) || 0 })
                    }
                    className="input-field pr-12"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-lantern-brown/40">
                    cm/端
                  </span>
                </div>
              </div>
              <div className="input-wrap">
                <label className="input-label">圈接头余量</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={s.config.ringJointAllowance}
                    onChange={(e) =>
                      s.setConfigPartial({ ringJointAllowance: parseFloat(e.target.value) || 0 })
                    }
                    className="input-field pr-12"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-lantern-brown/40">
                    cm/圈
                  </span>
                </div>
              </div>
              <div className="input-wrap">
                <label className="input-label">裁切损耗</label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="30"
                    value={s.config.cutWaste}
                    onChange={(e) =>
                      s.setConfigPartial({ cutWaste: Math.min(30, Math.max(0, parseFloat(e.target.value) || 0)) })
                    }
                    className="input-field pr-10"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-lantern-brown/40">
                    %
                  </span>
                </div>
              </div>
              <div className="input-wrap">
                <label className="input-label">横箍数量</label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="8"
                    value={s.config.hoopCount}
                    onChange={(e) =>
                      s.setConfigPartial({ hoopCount: Math.min(8, Math.max(0, parseInt(e.target.value) || 0)) })
                    }
                    className="input-field pr-10"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-lantern-brown/40">
                    道
                  </span>
                </div>
              </div>
              <div className="input-wrap sm:col-span-2">
                <label className="input-label">包含斜撑加固</label>
                <div
                  className="flex items-center gap-3 py-3 cursor-pointer select-none"
                  onClick={() => s.setConfigPartial({ hasDiagonal: !s.config.hasDiagonal })}
                >
                  <div className={`toggle-switch ${s.config.hasDiagonal ? 'on' : ''}`}>
                    <div className="toggle-knob" />
                  </div>
                  <span className="text-sm text-lantern-brown/75">
                    {s.config.hasDiagonal ? '包含交叉斜撑（增强稳定性）' : '不使用斜撑（简约样式）'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-lantern-gold/20 flex flex-wrap justify-between items-center gap-4">
            <div>
              {validation.valid ? (
                <span className="badge badge-green">✓ 参数校验通过</span>
              ) : (
                <span className="badge badge-red">有 {Object.keys(validation.errors).length} 项需修改</span>
              )}
            </div>
            <button className="btn-primary" disabled={!validation.valid} onClick={goNext}>
              查看计算结果 <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {s.compareMode === 'compare' && s.compareConfig && (
          <div className="lantern-card p-6 md:p-8 border-2 border-dashed border-lantern-red/30">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold font-serif flex items-center gap-2 text-lantern-red">
                <GitCompare size={20} />
                对比方案
              </h2>
              <span className="badge badge-red">方案 B</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <NumberInput
                label="上口直径"
                field="topDiameter"
                icon={<CircleDot size={14} className="text-lantern-red" />}
                value={s.compareConfig.dimensions.topDiameter}
                onChange={(v) => s.setCompareDimensions({ topDiameter: v })}
                error={compareValidation?.errors?.topDiameter}
              />
              <NumberInput
                label="下口直径"
                field="bottomDiameter"
                icon={<CircleDashed size={14} className="text-lantern-gold" />}
                value={s.compareConfig.dimensions.bottomDiameter}
                onChange={(v) => s.setCompareDimensions({ bottomDiameter: v })}
                error={compareValidation?.errors?.bottomDiameter}
              />
              <NumberInput
                label="灯笼高度"
                field="height"
                icon={<Maximize2 size={14} className="text-lantern-green" />}
                value={s.compareConfig.dimensions.height}
                onChange={(v) => s.setCompareDimensions({ height: v })}
                error={compareValidation?.errors?.height}
              />
              <NumberInput
                label={matInfo.thicknessLabel}
                field="thickness"
                icon={<Ruler size={14} className="text-blue-600" />}
                value={s.compareConfig.dimensions.thickness}
                onChange={(v) => s.setCompareDimensions({ thickness: v })}
                error={compareValidation?.errors?.thickness}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
