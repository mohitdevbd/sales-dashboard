import React, { useState } from 'react';
import { Upload, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { DashboardData } from '../types.ts';
import { parseExcelFile } from '../utils/excelParser.ts';
import { formatCurrency } from '../utils/helpers.ts';

interface CompareTabProps {
  currentData: DashboardData;
}

export const CompareTab: React.FC<CompareTabProps> = ({ currentData }) => {
  const [comparisonData, setComparisonData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    setError(null);
    setIsLoading(true);
    try {
      const data = await parseExcelFile(file);
      setComparisonData(data);
    } catch (err: any) {
      setError(err.message || "Failed to parse comparison file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const getPercentChange = (current: number, previous: number) => {
    if (previous === 0) return { val: 'N/A', isPositive: true };
    const diff = ((current - previous) / previous) * 100;
    return {
      val: `${diff > 0 ? '+' : ''}${diff.toFixed(1)}%`,
      isPositive: diff >= 0
    };
  };

  const renderComparisonRow = (label: string, currentVal: string, compareVal: string, change?: { val: string, isPositive: boolean }) => (
    <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-100 last:border-0 items-center hover:bg-slate-50/50 transition-colors">
      <div className="col-span-4 font-medium text-slate-700">{label}</div>
      <div className="col-span-3 font-semibold text-slate-900">{currentVal}</div>
      <div className="col-span-3 text-slate-500">{compareVal}</div>
      <div className="col-span-2 text-right">
        {change && (
          <span className={`text-sm font-medium px-2 py-1 rounded-full ${change.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {change.val}
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="animate-fadeIn">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Compare Periods</h2>
        <p className="text-slate-500">Upload another sales file to compare performance against the current dashboard.</p>
      </div>

      {!comparisonData ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 transition-all duration-200 bg-white flex flex-col items-center justify-center text-center h-64 ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400'
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
              <p className="text-slate-600">Analyzing comparison file...</p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                <Upload className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-medium text-slate-900">Upload Comparison File</h3>
              <p className="text-sm text-slate-500 mt-1 mb-4">Drag & drop or browse (.xlsx)</p>
              <div className="relative">
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <button className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
                  Select File
                </button>
              </div>
              {error && (
                <div className="mt-4 text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
            {/* Header Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Current Dataset</div>
                    <div className="font-bold text-lg text-blue-700">{currentData.dateRange}</div>
                </div>
                 <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Comparison Dataset</div>
                    <div className="font-bold text-lg text-slate-700">{comparisonData.dateRange}</div>
                </div>
            </div>

            {/* Comparison Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 grid grid-cols-12 gap-4 font-medium text-slate-500 text-xs uppercase tracking-wider">
                    <div className="col-span-4">Metric</div>
                    <div className="col-span-3">Current</div>
                    <div className="col-span-3">Comparison</div>
                    <div className="col-span-2 text-right">Change</div>
                </div>
                
                {renderComparisonRow(
                    "Total Sales Revenue", 
                    formatCurrency(currentData.totalSales), 
                    formatCurrency(comparisonData.totalSales),
                    getPercentChange(currentData.totalSales, comparisonData.totalSales)
                )}
                
                {renderComparisonRow(
                    "Total Transactions", 
                    currentData.totalTransactions.toLocaleString(), 
                    comparisonData.totalTransactions.toLocaleString(),
                    getPercentChange(currentData.totalTransactions, comparisonData.totalTransactions)
                )}
                
                {renderComparisonRow(
                    "Average Transaction Value", 
                    formatCurrency(currentData.totalSales / currentData.totalTransactions), 
                    formatCurrency(comparisonData.totalSales / comparisonData.totalTransactions),
                    getPercentChange((currentData.totalSales / currentData.totalTransactions), (comparisonData.totalSales / comparisonData.totalTransactions))
                )}

                <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-100 last:border-0 items-center">
                     <div className="col-span-4 font-medium text-slate-700">Top Performer</div>
                     <div className="col-span-3">
                        <div className="font-semibold text-slate-900">{currentData.topPerformer.name}</div>
                        <div className="text-xs text-slate-500">{formatCurrency(currentData.topPerformer.totalSales)}</div>
                     </div>
                     <div className="col-span-3">
                        <div className="text-slate-700">{comparisonData.topPerformer.name}</div>
                        <div className="text-xs text-slate-500">{formatCurrency(comparisonData.topPerformer.totalSales)}</div>
                     </div>
                     <div className="col-span-2 text-right text-slate-400">
                         {currentData.topPerformer.name === comparisonData.topPerformer.name ? 
                         <span className="inline-flex items-center text-green-600 text-xs bg-green-50 px-2 py-1 rounded"><CheckCircle2 size={12} className="mr-1"/> Retained</span> 
                         : '-'}
                     </div>
                </div>
            </div>
            
            <div className="flex justify-end">
                <button 
                    onClick={() => setComparisonData(null)}
                    className="text-slate-500 hover:text-red-600 text-sm font-medium px-4 py-2"
                >
                    Remove Comparison
                </button>
            </div>
        </div>
      )}
    </div>
  );
};