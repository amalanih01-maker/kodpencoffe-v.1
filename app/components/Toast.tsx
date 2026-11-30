'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Toast() {
  const { toast } = useKodpen();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    error: <AlertCircle className="w-4 h-4 text-rose-500" />,
    info: <Info className="w-4 h-4 text-indigo-500" />
  };

  const bgStyles = {
    success: 'bg-emerald-50/95 border-emerald-200 text-emerald-950',
    warning: 'bg-amber-50/95 border-amber-200 text-amber-950',
    error: 'bg-rose-50/95 border-rose-200 text-rose-950',
    info: 'bg-indigo-50/95 border-indigo-200 text-indigo-950'
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-3 duration-200">
      <div className={`px-4 py-3 rounded-2xl border shadow-lg backdrop-blur-xs flex items-center gap-2.5 max-w-sm text-xs font-semibold ${bgStyles[toast.type]}`}>
        {icons[toast.type]}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
