'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Toast() {
  const { toast } = useKodpen();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400" />,
    info: <Info className="w-4 h-4 text-[#F3E5AB]" />
  };

  const bgStyles = {
    success: 'bg-[#0D0E12]/95 border-[#D4AF37]/50 text-[#F3E5AB]',
    warning: 'bg-[#0D0E12]/95 border-amber-500/50 text-amber-200',
    error: 'bg-[#160B0E]/95 border-rose-500/50 text-rose-200',
    info: 'bg-[#0D0E12]/95 border-[#D4AF37]/35 text-zinc-100'
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-3 duration-200 no-print">
      <div className={`px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xs flex items-center gap-2.5 max-w-sm text-xs font-semibold ${bgStyles[toast.type]}`}>
        {icons[toast.type]}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
