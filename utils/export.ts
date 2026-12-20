import * as XLSX from 'xlsx';
import { DashboardData } from '../types';

export const exportToExcel = (data: DashboardData) => {
  const wb = XLSX.utils.book_new();

  // --- Sheet 1: Overview ---
  const summaryData = [
    ["SAMPLE TEXTILE Sales Dashboard Report"],
    ["Generated On", new Date().toLocaleString()],
    ["Date Range", data.dateRange],
    [], // spacer
    ["Key Metrics"],
    ["Total Sales Revenue", data.totalSales],
    ["Total Transactions", data.totalTransactions],
    ["Top Performer", data.topPerformer.name],
    ["Top Performer Sales", data.topPerformer.totalSales],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  
  // Set column widths for better readability
  wsSummary['!cols'] = [{ wch: 25 }, { wch: 25 }];
  
  XLSX.utils.book_append_sheet(wb, wsSummary, "Overview");

  // --- Sheet 2: Salesperson Rankings ---
  const salesRankData = data.salespersonRankings.map((item, index) => ({
    "Rank": index + 1,
    "Salesperson": item.name,
    "Total Sales": item.totalSales,
    "Transaction Count": item.transactionCount,
    "Share of Total": (item.totalSales / data.totalSales) // Excel can format this as %
  }));

  const wsSales = XLSX.utils.json_to_sheet(salesRankData);
  wsSales['!cols'] = [{ wch: 10 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsSales, "Salesperson Rankings");

  // --- Sheet 3: Buyer Rankings ---
  const buyerRankData = data.buyerRankings.map((item, index) => ({
    "Rank": index + 1,
    "Buyer": item.name,
    "Total Buy Value": item.totalSales,
    "Transaction Count": item.transactionCount,
    "Share of Total": (item.totalSales / data.totalSales)
  }));

  const wsBuyer = XLSX.utils.json_to_sheet(buyerRankData);
  wsBuyer['!cols'] = [{ wch: 10 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, wsBuyer, "Buyer Rankings");

  // Trigger Download
  XLSX.writeFile(wb, `NZ_Textile_Sales_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};