import React from 'react';

interface SliderProps {
  label: string;
  leftLabel: string;
  rightLabel: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

const Slider: React.FC<SliderProps> = ({ label, leftLabel, rightLabel, value, onChange, disabled }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <div className="flex items-center space-x-3">
        <span className="text-xs text-slate-500 w-16 text-right">{leftLabel}</span>
        <input
          type="range"
          min="-2"
          max="2"
          step="1"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          disabled={disabled}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:accent-slate-400 disabled:cursor-not-allowed"
        />
        <span className="text-xs text-slate-500 w-16 text-left">{rightLabel}</span>
      </div>
    </div>
  );
};

export default Slider;