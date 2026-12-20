import React, { useState, useMemo } from 'react';
import { DashboardData } from '../types.ts';
import { MetricCard } from './MetricCard.tsx';
import { RankingTable } from './RankingTable.tsx';
import { CompareTab } from './CompareTab.tsx';
import { ShareModal } from './ShareModal.tsx';
import { 
  LayoutDashboard, 
  GitCompare, 
  LogOut, 
  Printer, 
  FileDown, 
  Menu, 
  X, 
  DollarSign, 
  Award, 
  FileText, 
  ArrowLeft, 
  Share2,
  UserCheck 
} from 'lucide-react';
import { formatCurrency } from '../utils/helpers.ts';
import { exportToExcel } from '../utils/export.ts';

interface DashboardProps {
  data: DashboardData;
  onBack: () => void;
  isSharedView?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, onBack, isSharedView = false }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'compare'>('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [showFullNames, setShowFullNames] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadExcel = () => {
     try {
       exportToExcel(displayedData);
     } catch (e) {
       console.error("Export failed", e);
       alert("Failed to generate Excel file. Please try again.");
     }
  };

  // Name Mapping Logic
  const getDisplayName = (name: string): string => {
    const normalized = name.toLowerCase().replace(/[.,]/g, '').trim(); // Remove dots, commas, trim whitespace
    
    // Check against normalized keys based on provided list
    if (normalized.includes('md sir')) return "Mr. Saleudh Zaman Khan (Jitu), Managing Director";
    if (normalized.includes('director sir')) return "Mr. Sk. Monirul Islam, Director";
    if (normalized.includes('reza sir')) return "Mr. Md. Kamrul Ahsan (Reza)";
    if (normalized.includes('sohel sir')) return "Mr. Sohel Mohammad Sarwar";
    if (normalized.includes('lipu sir')) return "Mr. Kazi Amamul Haq (Lipu)";
    if (normalized.includes('wadud sir')) return "Mr. Md. Abdul Wadud";
    if (normalized.includes('amran sir')) return "Mr. Shah Amran";
    
    return name;
  };

  // Create a version of data with mapped names if toggle is active
  const displayedData = useMemo(() => {
    if (!showFullNames) return data;

    return {
      ...data,
      topPerformer: {
        ...data.topPerformer,
        name: getDisplayName(data.topPerformer.name)
      },
      salespersonRankings: data.salespersonRankings.map(p => ({
        ...p,
        name: getDisplayName(p.name)
      }))
    };
  }, [data, showFullNames]);

  // Determine title for shared view
  const displayTitle = displayedData.reportTitle || displayedData.fileName;
  const displayDesc = displayedData.reportDescription;

  return (
    <>
      <div className="flex h-screen bg-slate-50 font-sans print:block print:h-auto print:bg-white">
        {/* Sidebar (Desktop) - Hidden in Shared View */}
        {!isSharedView && (
          <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-white transition-all duration-300 print:hidden shadow-xl z-20">
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="font-bold text-white">D</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight leading-tight">SAMPLE TEXTILE</h1>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">Analytics Portal</p>
                    </div>
                </div>
            </div>
            
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4">Menu</div>
                <button 
                    onClick={() => setActiveTab('overview')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                >
                    <LayoutDashboard size={20} />
                    <span className="font-medium">Overview</span>
                </button>
                <button 
                    onClick={() => setActiveTab('compare')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${activeTab === 'compare' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                >
                    <GitCompare size={20} />
                    <span className="font-medium">Compare</span>
                </button>
            </nav>

            <div className="p-4 border-t border-slate-800 bg-slate-900">
                <button onClick={onBack} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors border border-slate-700 hover:border-slate-600 group">
                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-medium">Import New File</span>
                </button>
            </div>
          </aside>
        )}

        {/* Mobile Sidebar Overlay - Hidden in Shared View */}
        {isMobileMenuOpen && !isSharedView && (
          <div className="fixed inset-0 z-50 md:hidden flex">
              <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
              <aside className="relative w-64 bg-slate-900 text-white flex flex-col h-full shadow-2xl animate-slideInLeft">
                  <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                      <span className="font-bold text-xl">SAMPLE TEXTILE</span>
                      <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-white">
                          <X size={24} />
                      </button>
                  </div>
                  <nav className="flex-1 p-4 space-y-2">
                      <button onClick={() => { setActiveTab('overview'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
                          <LayoutDashboard size={20} /> Overview
                      </button>
                      <button onClick={() => { setActiveTab('compare'); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${activeTab === 'compare' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
                          <GitCompare size={20} /> Compare
                      </button>
                      
                      {/* Mobile Toggle */}
                      <button 
                        onClick={() => { setShowFullNames(!showFullNames); setIsMobileMenuOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${showFullNames ? 'bg-blue-600 text-white' : 'text-slate-400'}`}
                      >
                        <UserCheck size={20} /> <span>{showFullNames ? 'Full Names On' : 'Full Names'}</span>
                      </button>
                  </nav>
                  <div className="p-4 border-t border-slate-800">
                      <button onClick={onBack} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-white">
                          <LogOut size={20} /> Import New File
                      </button>
                  </div>
              </aside>
          </div>
        )}

        {/* Main Content Wrapper */}
        <div className={`flex-1 flex flex-col overflow-hidden print:overflow-visible print:h-auto print:block ${isSharedView ? 'max-w-5xl mx-auto w-full bg-white shadow-xl my-0 md:my-6 md:rounded-xl h-full md:h-[95vh] border border-slate-200' : ''}`}>
          
          {/* Top App Bar - Hidden in Shared View */}
          {!isSharedView && (
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 print:hidden">
                <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
                    <button className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" onClick={() => setIsMobileMenuOpen(true)}>
                        <Menu size={24} />
                    </button>
                    
                    <button 
                        onClick={onBack} 
                        className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-colors"
                        title="Back to Upload"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div className="min-w-0">
                        <h2 className="text-lg md:text-xl font-bold text-slate-800 truncate">
                            {activeTab === 'overview' ? 'Dashboard Overview' : 'Performance Comparison'}
                        </h2>
                        <p className="hidden md:block text-xs text-slate-500 truncate max-w-[200px]" title={displayedData.fileName}>{displayedData.fileName}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 md:gap-3 shrink-0">
                    
                    {/* Full Name Toggle Button */}
                    <button
                      onClick={() => setShowFullNames(!showFullNames)}
                      className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-all ${
                        showFullNames 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                      title="Toggle Full Names for Salespersons"
                    >
                      <UserCheck size={16} />
                      <span className="hidden sm:inline">{showFullNames ? 'Full Names On' : 'Full Names'}</span>
                    </button>

                    <div className="h-6 w-px bg-slate-200 mx-1 hidden md:block"></div>

                    <div className="relative">
                        <button 
                            onClick={() => setIsShareModalOpen(true)}
                            className="flex items-center justify-center gap-2 px-3 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Share Report"
                        >
                            <Share2 size={20} />
                            <span className="hidden lg:inline text-sm font-medium">Share</span>
                        </button>
                    </div>

                    <button 
                        onClick={handlePrint}
                        className="flex items-center justify-center gap-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Print Report"
                    >
                        <Printer size={20} />
                    </button>
                    <button 
                        onClick={handleDownloadExcel}
                        className="flex items-center justify-center gap-2 px-3 py-2 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                        title="Download Excel"
                    >
                        <FileDown size={20} />
                    </button>
                </div>
            </header>
          )}

          {/* Scrollable Main Content */}
          <main 
            id="dashboard-content" 
            className={`flex-1 overflow-y-auto bg-slate-50/50 p-4 md:p-8 print:overflow-visible print:h-auto print:p-0 print:bg-white ${isSharedView ? 'bg-white' : ''}`}
          >
              <div className="max-w-7xl mx-auto print:max-w-none">
                  
                  {/* Shared View Header (Only visible when regular header is hidden) */}
                  {isSharedView && (
                      <div className="mb-8 border-b border-slate-200 pb-6 pt-2">
                          <div className="flex justify-between items-end">
                              <div>
                                  <div className="flex items-center gap-2 mb-1">
                                      <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-xs">D</div>
                                      <span className="font-bold text-slate-900 tracking-wider text-sm">SAMPLE TEXTILE</span>
                                  </div>
                                  <h1 className="text-2xl font-bold text-slate-900">{displayTitle}</h1>
                                  {displayDesc && <p className="text-slate-600 mt-2 text-sm">{displayDesc}</p>}
                              </div>
                              <div className="text-right">
                                  <p className="font-medium text-slate-800">Sales Report</p>
                                  <p className="text-xs text-slate-400">Generated: {new Date().toLocaleDateString()}</p>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* Print Only Header */}
                  <div className="hidden print:block mb-8 border-b-2 border-slate-800 pb-4">
                      <div className="flex justify-between items-end">
                          <div>
                              <h1 className="text-4xl font-bold text-slate-900">SAMPLE TEXTILE</h1>
                              <h2 className="text-2xl text-slate-600 mt-2">{displayTitle}</h2>
                          </div>
                          <div className="text-right">
                              <p className="text-lg font-medium">{displayedData.dateRange}</p>
                          </div>
                      </div>
                  </div>

                  {activeTab === 'overview' ? (
                      <div className="animate-fadeIn space-y-6 md:space-y-8">
                          {/* Metrics Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 print:grid-cols-3 print:gap-4">
                          <MetricCard
                              title="Total Sales"
                              value={formatCurrency(displayedData.totalSales)}
                              icon={DollarSign}
                              highlight={false}
                          />
                          <MetricCard
                              title="Top Performer"
                              value={displayedData.topPerformer.name}
                              subtext={formatCurrency(displayedData.topPerformer.totalSales)}
                              icon={Award}
                              highlight={true}
                          />
                          <MetricCard
                              title="Total Transactions"
                              value={displayedData.totalTransactions.toLocaleString()}
                              subtext="Invoices Processed"
                              icon={FileText}
                              highlight={false}
                          />
                          </div>

                          {/* Tables */}
                          <div className="print-break grid grid-cols-1 gap-6 md:gap-8 print:block print:space-y-6">
                              {/* Salesperson Table - Shows Top 10 records */}
                              <div className="print:break-inside-avoid">
                                  <RankingTable 
                                      title="Top Sales Performance Ranking" 
                                      entityLabel="Salesperson" 
                                      valueLabel="TOTAL SALES VALUE"
                                      data={displayedData.salespersonRankings} 
                                      totalSales={displayedData.totalSales}
                                      limit={10}
                                  />
                              </div>
                              
                              {/* Buyer Table - Limited to Top 5 */}
                              <div className="print:break-inside-avoid">
                                  <RankingTable 
                                      title="Top Buying Performance Ranking" 
                                      entityLabel="Buyer"
                                      valueLabel="TOTAL BUY VALUE"
                                      data={displayedData.buyerRankings} 
                                      totalSales={displayedData.totalSales} 
                                      limit={5}
                                  />
                              </div>
                          </div>
                      </div>
                  ) : (
                      <CompareTab currentData={displayedData} />
                  )}

                  {/* Footer - Developer Credit */}
                  <div className="mt-12 pt-6 border-t border-slate-200 text-center text-slate-400 text-sm pb-8">
                      <p>
                          Developed by <a href="https://example.org" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600 hover:underline font-medium">Sample Studio</a>
                      </p>
                  </div>
              </div>
          </main>
        </div>
      </div>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        data={displayedData}
        targetElementId="dashboard-content"
      />
    </>
  );
};