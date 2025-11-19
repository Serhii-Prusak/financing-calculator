import React from 'react';
import { Label } from './ui/Label';
import { Input } from './ui/Input';
import { Slider } from './ui/Slider';

interface SliderRowProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  setValue: (v: number) => void;
  suffix?: string;
}

export function SliderRow({
  label,
  min,
  max,
  step,
  value,
  setValue,
  suffix,
}: SliderRowProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-xs text-gray-500">{suffix}</span>
      </div>
      <div className="flex items-center gap-3">
        <Slider
          className="flex-1"
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={(v) => setValue(v[0])}
        />
        <Input
          type="number"
          className="w-36"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          step={step}
          min={min}
          max={max}
        />
      </div>
    </div>
  );
}

