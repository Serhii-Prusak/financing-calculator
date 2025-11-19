import React from 'react';
import { Card, CardContent } from './ui/Card';

interface ConfigCardProps {
  title: string;
  children: React.ReactNode;
}

export function ConfigCard({ title, children }: ConfigCardProps) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <h3 className="font-semibold">{title}</h3>
        <div className="space-y-3">{children}</div>
      </CardContent>
    </Card>
  );
}

