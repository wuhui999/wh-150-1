import { Leaf, Wrench } from 'lucide-react';
import { MaterialType } from '@/types';
import { MATERIAL_TYPES } from '@/constants';

interface Props {
  value: MaterialType;
  onChange: (m: MaterialType) => void;
}

export function MaterialSelector({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {(Object.keys(MATERIAL_TYPES) as MaterialType[]).map((k) => {
        const m = MATERIAL_TYPES[k];
        const selected = value === k;
        const Icon = k === 'bamboo' ? Leaf : Wrench;
        return (
          <div
            key={k}
            className={`type-card ${selected ? 'selected' : ''} !p-5`}
            onClick={() => onChange(k)}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                  selected
                    ? k === 'bamboo'
                      ? 'bg-lantern-green text-white shadow-lg shadow-lantern-green/25'
                      : 'bg-gray-700 text-white shadow-lg shadow-gray-700/25'
                    : 'bg-lantern-cream text-lantern-brown/60'
                }`}
              >
                <Icon size={24} strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold font-serif mb-1 text-lantern-brown">{m.name}</h3>
                <p className="text-xs text-lantern-brown/55 mb-2">{m.description}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-gold text-[11px]">
                    直条余量 {m.jointAllowance}cm/端
                  </span>
                  <span className="badge badge-gold text-[11px]">
                    圈接头 {m.ringJointAllowance}cm
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
