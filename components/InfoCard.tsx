
import React from 'react';

interface InfoCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  mono?: boolean;
}

export const InfoCard: React.FC<InfoCardProps> = ({ label, value, icon, mono }) => {
  return (
    <div className="bg-white dark:bg-[#111827]/50 border border-slate-200 dark:border-slate-800/60 p-5 rounded-xl flex items-center gap-4 transition-all hover:bg-slate-50 dark:hover:bg-[#111827] hover:border-blue-500/30 shadow-sm dark:shadow-none">
      {icon && (
        <div className="bg-slate-100 dark:bg-[#1e293b] p-3 rounded-lg text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
      <div className="overflow-hidden">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{label}</p>
        <p className={`text-xl font-bold truncate ${mono ? 'mono text-slate-900 dark:text-slate-100' : 'text-slate-900 dark:text-slate-100'}`}>
          {value}
        </p>
      </div>
    </div>
  );
};
