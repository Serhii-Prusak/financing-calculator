import React from 'react';
import { AlertCircle } from 'lucide-react';
import { FinancingParameters } from '../types';
import { validateParameters, getWarnings } from '../lib/validation';

interface ValidationWarningsProps {
  params: FinancingParameters;
}

export function ValidationWarnings({ params }: ValidationWarningsProps) {
  const errors = validateParameters(params);
  const warnings = getWarnings(params);

  if (errors.length === 0 && warnings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Validation Errors</h3>
              <ul className="mt-2 space-y-1 text-sm text-red-800">
                {errors.map((error, idx) => (
                  <li key={idx}>
                    <strong>{error.field}:</strong> {error.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-900">Warnings</h3>
              <ul className="mt-2 space-y-1 text-sm text-yellow-800">
                {warnings.map((warning, idx) => (
                  <li key={idx}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

