'use client';

export interface SwitchOption { value: string; label: string }

/** A few choices side by side, one of them on. */
export function Switch({ label, options, value, onChange, className = '' }: {
  label: string; options: readonly SwitchOption[]; value: string; onChange: (value: string) => void; className?: string;
}) {
  return <div className={`dev-switch ${className}`.trim()} role="group" aria-label={label}>
    {options.map((option) => <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>;
}
