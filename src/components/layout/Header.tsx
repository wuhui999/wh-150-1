import { useLocation, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Settings, Calculator, Layout, List, Download } from 'lucide-react';
import { useLanternStore } from '@/store/useLanternStore';
import { STEPS } from '@/constants';

const iconMap: Record<string, React.ElementType> = {
  Settings,
  Calculator,
  Layout,
  List,
  Download,
};

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentStep, setCurrentStep } = useLanternStore();

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.path === location.pathname)
  );

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-[rgba(212,165,116,0.25)] no-print">
      <div className="container max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setCurrentStep(0); navigate('/'); }}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-lantern-red to-[#8b0b1e] flex items-center justify-center shadow-lg shadow-lantern-red/25">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white">
                <path d="M12 2C7.58 2 4 5.58 4 10v1c0 3.87 3.13 7 7 7h2c3.87 0 7-3.13 7-7v-1c0-4.42-3.58-8-8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M9 18v2h6v-2M8 22h8M12 4v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-lantern-brown font-serif leading-tight">灯笼骨架计算器</h1>
              <p className="text-xs text-lantern-brown/60">传统匠艺 · 科学下料</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs text-lantern-brown/50">v1.0 · 纯前端</span>
            <span className="badge badge-green">本地存储</span>
          </div>
        </div>

        <div className="step-indicator flex-wrap">
          {STEPS.map((step, idx) => {
            const Icon = iconMap[step.icon];
            const isActive = idx === currentIdx;
            const isCompleted = idx < currentIdx;
            return (
              <div key={step.key} className="flex items-center">
                <button
                  className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                  onClick={() => { setCurrentStep(idx); navigate(step.path); }}
                >
                  <span className="step-dot">
                    {isCompleted ? <Check size={14} /> : idx + 1}
                  </span>
                  <span className="hidden sm:inline">
                    {Icon && <Icon size={14} className="inline mr-1.5 -mt-0.5" />}
                    {step.name}
                  </span>
                </button>
                {idx < STEPS.length - 1 && <div className="step-connector" />}
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
