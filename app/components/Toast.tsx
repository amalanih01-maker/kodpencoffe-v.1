'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Toast() {
  const { toast } = useKodpen();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600" />,
    error: <AlertCircle className="w-4 h-4 text-rose-600" />,
    info: <Info className="w-4 h-4 text-zinc-700" />,
  };

  const bgStyles = {
    success: 'bg-white border-emerald-200 text-zinc-900',
    warning: 'bg-white border-amber-200 text-zinc-900',
    error: 'bg-white border-rose-200 text-rose-700',
    info: 'bg-white border-zinc-200 text-zinc-900',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-3 duration-200 no-print">
      <div
        className={`px-4 py-3 rounded-2xl border shadow-lg flex items-center gap-2.5 max-w-sm text-xs font-semibold ${bgStyles[toast.type]}`}
      >
        {icons[toast.type]}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
