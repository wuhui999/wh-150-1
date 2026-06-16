import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STEPS } from '@/constants';
import { useLanternStore } from '@/store/useLanternStore';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentStep, setCurrentStep, prevStep, nextStep } = useLanternStore();

  const currentIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.path === location.pathname)
  );
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < STEPS.length - 1;

  const onPrev = () => {
    const prevIdx = currentIdx - 1;
    setCurrentStep(prevIdx);
    navigate(STEPS[prevIdx].path);
  };
  const onNext = () => {
    const nextIdx = currentIdx + 1;
    setCurrentStep(nextIdx);
    navigate(STEPS[nextIdx].path);
  };

  return (
    <div className="min-h-full flex flex-col pattern-bg">
      <Header />

      <main className="flex-1 container max-w-7xl mx-auto px-6 py-8">
        <div key={location.pathname} className="page-enter">
          {children}
        </div>
      </main>

      <footer className="no-print py-5 border-t border-[rgba(212,165,116,0.2)] bg-white/60 backdrop-blur-sm">
        <div className="container max-w-7xl mx-auto px-6 flex items-center justify-between">
          <p className="text-sm text-lantern-brown/50">
            © {new Date().getFullYear()} 灯笼骨架计算器 · 供匠人参考使用
          </p>
          <div className="flex items-center gap-3">
            <button
              className="btn-secondary !py-2 !px-5 !text-sm"
              onClick={onPrev}
              disabled={!hasPrev}
            >
              <ChevronLeft size={16} />
              <span className="hidden sm:inline">上一步</span>
            </button>
            <button
              className="btn-primary !py-2 !px-5 !text-sm"
              onClick={onNext}
              disabled={!hasNext}
            >
              <span className="hidden sm:inline">下一步</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
