import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtext, icon: Icon, highlight }) => {
  return (
    <div className={`p-6 rounded-xl shadow-sm border ${highlight ? 'bg-blue-600 text-white border-blue-700' : 'bg-white text-slate-800 border-slate-200'} flex flex-col justify-between h-full transition-all hover:shadow-md`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className={`text-sm font-medium uppercase tracking-wider ${highlight ? 'text-blue-100' : 'text-slate-500'}`}>{title}</h3>
        <div className={`p-2 rounded-lg ${highlight ? 'bg-blue-500/30' : 'bg-slate-100'}`}>
          <Icon size={20} className={highlight ? 'text-white' : 'text-slate-600'} />
        </div>
      </div>
      <div>
        <div className="text-3xl font-bold mb-1">{value}</div>
        {subtext && <p className={`text-sm ${highlight ? 'text-blue-100' : 'text-slate-500'}`}>{subtext}</p>}
      </div>
    </div>
  );
};
