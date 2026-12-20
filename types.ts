export interface SalesRecord {
  salesperson: string;
  buyer: string;
  amount: number;
  date: Date | null;
  originalRow: any;
}

export interface AggregatedData {
  name: string;
  totalSales: number;
  transactionCount: number;
}

export interface DashboardData {
  fileName: string;
  totalSales: number;
  totalTransactions: number;
  topPerformer: AggregatedData;
  salespersonRankings: AggregatedData[];
  buyerRankings: AggregatedData[];
  dateRange: string;
  rawCount: number;
  // Optional metadata for sharing
  reportTitle?: string;
  reportDescription?: string;
  monthlyTotals?: { label: string; totalSales: number }[];
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  DASHBOARD = 'DASHBOARD',
}