import React from 'react';
import { AggregatedData } from '../types';
import { formatCurrency } from '../utils/helpers';

interface ChartProps {
  title: string;
  data: { label: string; value: number; formattedValue: string }[];
  colorClass: string;
  height?: number;
}

const BarChart: React.FC<ChartProps> = ({ title, data, colorClass, height = 200 }) => {
  const maxValue = Math.max(...data.map((d) => d.value), 0);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <h3 className="font-semibold text-slate-800 mb-6">{title}</h3>
      <div className="flex-1 flex items-end gap-2 sm:gap-4 h-[200px] border-b border-slate-100 pb-2">
        {data.map((item, index) => {
          const heightPercentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
          return (
            <div key={index} className="flex-1 flex flex-col justify-end group relative">
              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 w-max">
                <div className="bg-slate-800 text-white text-xs rounded py-1 px-2 shadow-lg">
                  <div className="font-semibold">{item.label}</div>
                  <div>{item.formattedValue}</div>
                </div>
                {/* Arrow */}
                <div className="w-2 h-2 bg-slate-800 rotate-45 absolute left-1/2 -translate-x-1/2 -bottom-1"></div>
              </div>

              <div 
                className={`w-full rounded-t-md transition-all duration-500 ease-out ${colorClass} opacity-80 hover:opacity-100`}
                style={{ height: `${Math.max(heightPercentage, 2)}%` }}
              ></div>
            </div>
          );
        })}
      </div>
      {/* Labels */}
      <div className="flex gap-2 sm:gap-4 mt-2">
        {data.map((item, index) => (
          <div key={index} className="flex-1 text-center">
            <p className="text-[10px] sm:text-xs text-slate-500 truncate px-1" title={item.label}>
              {item.label.split(' ')[0]}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

interface SalesChartsProps {
  data: AggregatedData[];
}

export const SalesCharts: React.FC<SalesChartsProps> = ({ data }) => {
  // Top 5 Sales Value (Title: Top Order By Name)
  const topSalesData = data
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, 5)
    .map(d => ({
      label: d.name,
      value: d.totalSales,
      formattedValue: formatCurrency(d.totalSales)
    }));

  // Top 7 Order Count (Title: Top 7 by Order Volume)
  const topOrdersData = [...data]
    .sort((a, b) => b.transactionCount - a.transactionCount)
    .slice(0, 7)
    .map(d => ({
      label: d.name,
      value: d.transactionCount,
      formattedValue: `${d.transactionCount} Orders`
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 print-break">
      <BarChart 
        title="Top Order By Name" 
        data={topSalesData} 
        colorClass="bg-blue-500" 
      />
      <BarChart 
        title="Top 7 by Order Volume" 
        data={topOrdersData} 
        colorClass="bg-indigo-500" 
      />
    </div>
  );
};