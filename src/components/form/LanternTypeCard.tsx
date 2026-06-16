import { Circle, Square, Hexagon, Octagon } from 'lucide-react';
import { LanternType } from '@/types';
import { LANTERN_TYPE_LIST } from '@/constants';

interface Props {
  value: LanternType;
  onChange: (t: LanternType) => void;
}

const iconMap: Record<LanternType, React.ElementType> = {
  square: Square,
  hexagon: Hexagon,
  octagon: Octagon,
  circle: Circle,
};

export function LanternTypeCard({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {LANTERN_TYPE_LIST.map((t) => {
        const Icon = iconMap[t.key];
        const selected = value === t.key;
        return (
          <div
            key={t.key}
            className={`type-card ${selected ? 'selected' : ''}`}
            onClick={() => onChange(t.key)}
          >
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
                  selected
                    ? 'bg-lantern-red text-white shadow-lg shadow-lantern-red/25'
                    : 'bg-lantern-cream text-lantern-brown/60'
                }`}
              >
                <Icon size={32} strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-bold font-serif mb-1 text-lantern-brown">
                {t.name}
                {t.approx && <span className="badge badge-gold ml-2 text-[10px]">近似</span>}
              </h3>
              <p className="text-xs text-lantern-brown/55 leading-relaxed">{t.description}</p>
              <div className="mt-3 text-[11px] text-lantern-brown/40">
                {t.approx ? `按正${t.sides}边形` : `${t.sides}边等分`}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
