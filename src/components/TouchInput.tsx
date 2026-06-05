/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface TouchInputProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit: string;
  onChange: (val: number) => void;
  helperText?: string;
}

export default function TouchInput({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit,
  onChange,
  helperText
}: TouchInputProps) {
  
  const handleDecrement = () => {
    const newVal = Math.max(min, value - step);
    onChange(newVal);
  };

  const handleIncrement = () => {
    const newVal = Math.min(max, value + step);
    onChange(newVal);
  };

  return (
    <div id={`touch-input-${id}`} className="space-y-2 bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
      <div className="flex justify-between items-center">
        <label htmlFor={id} className="text-xs font-semibold text-[#64748B] block tracking-wide uppercase">
          {label}
        </label>
        <div className="flex items-center gap-1.5 font-mono">
          <span className="text-lg font-black text-[#2563EB] font-display">
            {step >= 0.1 && step < 1 ? value.toFixed(1) : value}
          </span>
          <span className="text-xs text-[#64748B] font-semibold">{unit}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Decrement Touch Target (Min 44px height/width for iPad) */}
        <button
          type="button"
          onClick={handleDecrement}
          className="w-10 h-10 flex items-center justify-center bg-white border border-[#E2E8F0] text-[#1E293B] rounded-lg hover:bg-[#F1F5F9] active:scale-95 transition-all text-xl font-bold select-none cursor-pointer shadow-sm"
          style={{ minWidth: '40px', minHeight: '40px' }}
        >
          -
        </button>

        {/* Input slider */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="flex-1 h-2 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#2563EB] focus:outline-none focus:ring-1 focus:ring-[#2563EB]"
        />

        {/* Increment Touch Target */}
        <button
          type="button"
          onClick={handleIncrement}
          className="w-10 h-10 flex items-center justify-center bg-white border border-[#E2E8F0] text-[#1E293B] rounded-lg hover:bg-[#F1F5F9] active:scale-95 transition-all text-xl font-bold select-none cursor-pointer shadow-sm"
          style={{ minWidth: '40px', minHeight: '40px' }}
        >
          +
        </button>
      </div>

      {helperText && (
        <span className="block text-[11px] text-[#64748B] font-medium leading-relaxed">
          {helperText}
        </span>
      )}
    </div>
  );
}
