import React from 'react';
import { AggregatedData } from '../types';
import { formatCurrency, formatPercentage } from '../utils/helpers';
import { Trophy, Medal } from 'lucide-react';

interface RankingTableProps {
  title: string;
  data: AggregatedData[];
  totalSales: number;
  entityLabel: string;
  valueLabel: string;
  limit?: number;
}

export const RankingTable: React.FC<RankingTableProps> = ({ title, data, totalSales, entityLabel, valueLabel, limit }) => {
  // Show top X if limit provided, otherwise show all
  const displayData = limit ? data.slice(0, limit) : data;
  const isLimited = limit && limit < data.length;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6 last:mb-0">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-1 rounded-full">
            {limit ? `Top ${limit}` : 'All Records'}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
              <th className="px-6 py-4 font-medium">Rank</th>
              <th className="px-6 py-4 font-medium">{entityLabel}</th>
              <th className="px-6 py-4 font-medium text-right">{valueLabel}</th>
              <th className="px-6 py-4 font-medium text-right">% of Total</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {displayData.map((item, index) => {
              const isTop = index === 0;
              return (
                <tr 
                  key={item.name} 
                  className={`border-b border-slate-50 last:border-b-0 transition-colors ${isTop ? 'bg-blue-50/60 hover:bg-blue-50' : 'hover:bg-slate-50'}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-mono ${isTop ? 'text-blue-600 font-bold' : 'text-slate-400'}`}>#{index + 1}</span>
                      {isTop && <Trophy size={14} className="text-amber-500" />}
                      {index === 1 && <Medal size={14} className="text-slate-400" />}
                      {index === 2 && <Medal size={14} className="text-orange-400" />}
                    </div>
                  </td>
                  <td className={`px-6 py-4 ${isTop ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                    {item.name}
                  </td>
                  <td className={`px-6 py-4 text-right ${isTop ? 'font-bold text-blue-700' : 'text-slate-600'}`}>
                    {formatCurrency(item.totalSales)}
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500">
                    <div className="flex items-center justify-end gap-2">
                      <span>{formatPercentage(item.totalSales, totalSales)}</span>
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${isTop ? 'bg-blue-500' : 'bg-slate-400'}`} 
                          style={{ width: formatPercentage(item.totalSales, totalSales) }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {isLimited && (
            <div className="px-6 py-3 bg-slate-50/50 border-t border-slate-100 text-center text-xs text-slate-500">
                Showing top {limit} of {data.length} records
            </div>
        )}
      </div>
    </div>
  );
};