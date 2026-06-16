import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DIMENSION_RANGES } from '@/constants';

type FieldKey = keyof typeof DIMENSION_RANGES;

interface Props {
  label: string;
  field: FieldKey;
  value: number | string;
  onChange: (v: number) => void;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export function NumberInput({ label, field, value, onChange, error, hint, icon, disabled }: Props) {
  const range = DIMENSION_RANGES[field];
  const hasError = !!error;
  const valid = !hasError && value !== '' && value !== undefined;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange(NaN);
      return;
    }
    const n = parseFloat(raw);
    onChange(isNaN(n) ? NaN : n);
  };

  return (
    <div className="input-wrap">
      <label className="input-label">
        {icon && <span className="flex items-center">{icon}</span>}
        {label}
        <span className="text-lantern-brown/40">({range.unit})</span>
        {valid && <CheckCircle2 size={14} className="text-lantern-green ml-auto" />}
      </label>
      <div className="relative">
        <input
          type="number"
          step={range.step}
          min={range.min}
          max={range.max}
          value={value === undefined || isNaN(value as number) ? '' : value}
          onChange={handleChange}
          disabled={disabled}
          className={`input-field pr-14 ${hasError ? 'input-error' : ''}`}
          placeholder={`${range.min} ~ ${range.max}`}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-lantern-brown/40 font-medium pointer-events-none">
          {range.unit}
        </span>
      </div>
      {hasError ? (
        <p className="input-error-msg flex items-start gap-1">
          <AlertTriangle size={13} className="mt-0.5 flex-shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="input-hint">{hint}</p>
      ) : null}
    </div>
  );
}
