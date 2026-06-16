import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LanternConfig, LanternType, MaterialType, Dimensions, CalculationResult, CompareMode } from '@/types';
import { DEFAULT_CONFIG, STORAGE_KEY, CURRENT_CONFIG_KEY, MATERIAL_TYPES } from '@/constants';
import { calculateLantern } from '@/utils/calculator';
import { uid, generateName } from '@/utils/format';

interface LanternState {
  config: LanternConfig;
  compareConfig: LanternConfig | null;
  compareMode: CompareMode;
  result: CalculationResult;
  compareResult: CalculationResult | null;
  savedConfigs: LanternConfig[];
  currentStep: number;

  setType: (type: LanternType) => void;
  setMaterial: (material: MaterialType) => void;
  setDimensions: (dims: Partial<Dimensions>) => void;
  setConfigPartial: (cfg: Partial<LanternConfig>) => void;
  toggleCompareMode: () => void;
  setCompareDimensions: (dims: Partial<Dimensions>) => void;
  setCompareConfigPartial: (cfg: Partial<LanternConfig>) => void;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  saveConfig: (name?: string) => void;
  loadConfig: (id: string) => void;
  deleteConfig: (id: string) => void;
  recalculate: () => void;
}

function createDefaultConfig(): LanternConfig {
  return {
    id: uid(),
    name: generateName(),
    type: DEFAULT_CONFIG.type,
    material: DEFAULT_CONFIG.material,
    dimensions: { ...DEFAULT_CONFIG.dimensions },
    jointAllowance: DEFAULT_CONFIG.jointAllowance,
    ringJointAllowance: DEFAULT_CONFIG.ringJointAllowance,
    cutWaste: DEFAULT_CONFIG.cutWaste,
    hoopCount: DEFAULT_CONFIG.hoopCount,
    hasDiagonal: DEFAULT_CONFIG.hasDiagonal,
    createdAt: Date.now(),
  };
}

export const useLanternStore = create<LanternState>()(
  persist(
    (set, get) => {
      const defaultConfig = createDefaultConfig();
      return {
        config: defaultConfig,
        compareConfig: null,
        compareMode: 'single',
        result: calculateLantern(defaultConfig),
        compareResult: null,
        savedConfigs: [],
        currentStep: 0,

        setType: (type) => {
          const cfg = { ...get().config, type };
          set({ config: cfg });
          get().recalculate();
        },

        setMaterial: (material) => {
          const matInfo = MATERIAL_TYPES[material];
          const cfg = {
            ...get().config,
            material,
            jointAllowance: matInfo.jointAllowance,
            ringJointAllowance: matInfo.ringJointAllowance,
          };
          set({ config: cfg });
          if (get().compareMode === 'compare' && get().compareConfig) {
            set({
              compareConfig: {
                ...get().compareConfig!,
                material,
                jointAllowance: matInfo.jointAllowance,
                ringJointAllowance: matInfo.ringJointAllowance,
              },
            });
            get().recalculate();
          }
          get().recalculate();
        },

        setDimensions: (dims) => {
          const cfg = {
            ...get().config,
            dimensions: { ...get().config.dimensions, ...dims },
          };
          set({ config: cfg });
          get().recalculate();
        },

        setConfigPartial: (cfg) => {
          const newCfg = { ...get().config, ...cfg };
          if (cfg.dimensions) {
            newCfg.dimensions = { ...get().config.dimensions, ...cfg.dimensions };
          }
          set({ config: newCfg });
          get().recalculate();
        },

        toggleCompareMode: () => {
          const mode = get().compareMode;
          if (mode === 'single') {
            const base = get().config;
            const newCompare: LanternConfig = {
              ...base,
              id: uid(),
              name: generateName() + '_对比',
              createdAt: Date.now(),
              dimensions: {
                ...base.dimensions,
                topDiameter: Math.round(base.dimensions.topDiameter * 1.2 * 10) / 10,
                bottomDiameter: Math.round(base.dimensions.bottomDiameter * 1.2 * 10) / 10,
                height: Math.round(base.dimensions.height * 1.2 * 10) / 10,
              },
            };
            set({ compareMode: 'compare', compareConfig: newCompare });
            get().recalculate();
          } else {
            set({ compareMode: 'single', compareConfig: null, compareResult: null });
          }
        },

        setCompareDimensions: (dims) => {
          if (!get().compareConfig) return;
          const cfg = {
            ...get().compareConfig,
            dimensions: { ...get().compareConfig.dimensions, ...dims },
          };
          set({ compareConfig: cfg });
          get().recalculate();
        },

        setCompareConfigPartial: (cfg) => {
          if (!get().compareConfig) return;
          const newCfg = { ...get().compareConfig, ...cfg };
          if (cfg.dimensions) {
            newCfg.dimensions = { ...get().compareConfig.dimensions, ...cfg.dimensions };
          }
          set({ compareConfig: newCfg });
          get().recalculate();
        },

        setCurrentStep: (step) => set({ currentStep: step }),

        nextStep: () => {
          const s = get().currentStep;
          if (s < 4) set({ currentStep: s + 1 });
        },

        prevStep: () => {
          const s = get().currentStep;
          if (s > 0) set({ currentStep: s - 1 });
        },

        saveConfig: (name) => {
          const cfg = { ...get().config, name: name || get().config.name, createdAt: Date.now(), id: uid() };
          const saved = [...get().savedConfigs, cfg];
          set({ savedConfigs: saved, config: cfg });
        },

        loadConfig: (id) => {
          const saved = get().savedConfigs;
          const found = saved.find((c) => c.id === id);
          if (found) {
            set({ config: { ...found } });
            get().recalculate();
          }
        },

        deleteConfig: (id) => {
          const saved = get().savedConfigs.filter((c) => c.id !== id);
          set({ savedConfigs: saved });
        },

        recalculate: () => {
          const { config, compareConfig, compareMode } = get();
          const r = calculateLantern(config);
          const cr = compareMode === 'compare' && compareConfig ? calculateLantern(compareConfig) : null;
          set({ result: r, compareResult: cr });
        },
      };
    },
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        savedConfigs: state.savedConfigs,
        config: state.config,
        compareMode: state.compareMode,
        compareConfig: state.compareConfig,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.recalculate();
        }
      },
    }
  )
);
