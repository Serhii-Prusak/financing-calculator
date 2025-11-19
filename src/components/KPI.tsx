import React from 'react';

interface KPIProps {
  label: string;
  value: string;
}

export function KPI({ label, value }: KPIProps) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

