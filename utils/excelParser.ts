import * as XLSX from 'xlsx';
import { SalesRecord, DashboardData, AggregatedData } from '../types.ts';
import { formatDate } from './helpers.ts';

// ---------- Helper: Smart column finder ----------
const normalizeHeader = (h: string): string => {
  // Replace newlines with space, collapse multiple spaces, trim
  // This handles "LC Rcv.\nDate" -> "lc rcv. date"
  return String(h).toLowerCase().replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
};

const findColumn = (
  headers: string[],
  possibleNames: string[],
  excludedNames: string[] = []
): string | undefined => {
  const normalizedHeaders = headers.map(normalizeHeader);
  const normalizedPossibleNames = possibleNames.map(n => normalizeHeader(n));
  const normalizedExcluded = excludedNames.map(n => normalizeHeader(n));

  const isExcluded = (h: string) => normalizedExcluded.some(ex => h.includes(ex));

  // 1) Exact match (High Priority)
  for (const name of normalizedPossibleNames) {
    const index = normalizedHeaders.findIndex((h, i) => h === name && !isExcluded(h));
    if (index !== -1) return headers[index];
  }

  // 2) Contains match (Low Priority fallback)
  for (const name of normalizedPossibleNames) {
    const index = normalizedHeaders.findIndex((h, i) => h.includes(name) && !isExcluded(h));
    if (index !== -1) return headers[index];
  }

  return undefined;
};

// ---------- Helper: Safe number parse ----------
const parseAmount = (value: any): number | null => {
  if (value == null) return null;
  if (typeof value === 'number') return isNaN(value) ? null : value;
  
  const strVal = String(value).trim();
  if (!strVal) return null;

  // Remove commas, currency symbols, keep digits and dots
  const cleaned = strVal.replace(/[^0-9.-]/g, '');
  if (!cleaned) return null;

  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

// ---------- Main parser ----------
export const parseExcelFile = async (file: File): Promise<DashboardData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error('Could not read file data.'));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: null });

        if (jsonData.length === 0) {
          reject(new Error('File appears to be empty'));
          return;
        }

        const headers = Object.keys(jsonData[0]);

        // 1) Amount column: STRICTLY "TOTAL" or Column H (Index 7)
        // We explicitly EXCLUDE "usd" and "amd" to prevent summing those columns.
        let amountCol = findColumn(headers, ['total', 'total amount'], ['usd', 'amd', 'value in usd', 'rate']);
        
        // Fallback: If no "TOTAL" header found, assume Column H (Index 7) if it exists
        if (!amountCol && headers.length >= 8) {
           amountCol = headers[7]; // 0-based index 7 is the 8th column (H)
           console.log("Using Column H (Index 7) as fallback for Amount:", amountCol);
        }

        // 2) Date column: Priority "LC Rcv. Date"
        const dateCol = findColumn(headers, [
          'lc rcv. date', 
          'lc receive date', 
          'lc date', 
          'date',
          'time'
        ], []);

        // 3) Salesperson: Priority "Order By"
        const salespersonCol = findColumn(headers, [
          'order by',
          'merchandiser',
          'salesperson',
          'sales person',
          'rep',
          'agent'
        ], []);

        // 4) Buyer: Priority "Buyer / Party Name"
        const buyerCol = findColumn(headers, [
          'buyer / party name',
          'buyer',
          'party name',
          'customer',
          'client',
          'party'
        ], []);

        if (!amountCol) {
          reject(new Error("Could not detect a 'TOTAL' column or Column H. Please ensure the file has a 'TOTAL' column."));
          return;
        }

        const records: SalesRecord[] = [];
        let minDate: Date | null = null;
        let maxDate: Date | null = null;

        jsonData.forEach((row) => {
           const rowValues = Object.values(row).map(v => String(v).toLowerCase().trim());
           
           // Check for explicit "Total" labels
           const isSummaryRow = rowValues.some(val => 
               val === 'total' || 
               val === 'grand total' || 
               val.startsWith('total ') ||
               val.includes('total amount')
           );

           if (isSummaryRow) return;

          // --- EXTRACT VALUES ---
          const rawAmount = row[amountCol as string];
          const amount = parseAmount(rawAmount);

          if (amount == null) return;

          const rawSalesperson = salespersonCol ? row[salespersonCol] : '';
          const rawBuyer = buyerCol ? row[buyerCol] : '';
          
          const salesperson = String(rawSalesperson || '').trim();
          const buyer = String(rawBuyer || '').trim();

          // --- ANTI-DOUBLE COUNTING: GHOST ROW CHECK ---
          // The specific CSV provided has a footer row: `,,,,,,,98683089.06,`
          // It has an amount, but NO Buyer Name and NO Salesperson Name.
          // We must skip rows that have Money but No Identities to avoid adding the Grand Total.
          if ((!salesperson || salesperson === 'Unknown') && (!buyer || buyer === 'Unknown')) {
             // Allow "Unknown" if it's explicitly written in the cell, but if it was empty string turned into Unknown, be careful.
             // Here we check if the raw values were falsy.
             if (!rawSalesperson && !rawBuyer) {
                 return;
             }
          }

          let dateObj: Date | null = null;
          if (dateCol && row[dateCol]) {
             const dVal = row[dateCol];
             if (dVal instanceof Date) {
               dateObj = dVal;
             } else if (typeof dVal === 'number') {
               // Excel serial date conversion
               dateObj = new Date(Math.round((dVal - 25569) * 86400 * 1000));
             } else {
               const d = new Date(dVal);
               if (!isNaN(d.getTime())) dateObj = d;
             }
          }

          if (dateObj) {
            if (!minDate || dateObj < minDate) minDate = dateObj;
            if (!maxDate || dateObj > maxDate) maxDate = dateObj;
          }

          records.push({
            salesperson: salesperson || 'Unknown',
            buyer: buyer || 'Unknown',
            amount: amount,
            date: dateObj,
            originalRow: row
          });
        });

        // --- Aggregation ---
        const aggregate = (keySelector: (r: SalesRecord) => string): AggregatedData[] => {
            const map = new Map<string, AggregatedData>();
            records.forEach(r => {
                const key = keySelector(r);
                if (!key || key.toLowerCase() === 'unknown' || key.toLowerCase() === 'undefined') return;
                
                const entry = map.get(key);
                if (entry) {
                    entry.totalSales += r.amount;
                    entry.transactionCount++;
                } else {
                    map.set(key, { name: key, totalSales: r.amount, transactionCount: 1 });
                }
            });
            return Array.from(map.values()).sort((a,b) => b.totalSales - a.totalSales);
        };

        const salespersonRankings = aggregate(r => r.salesperson);
        const buyerRankings = aggregate(r => r.buyer);
        
        // Sum total (using processed records only)
        const totalSales = records.reduce((acc, r) => acc + r.amount, 0);

        let dateRange = 'Date Not Detected';
        if (minDate && maxDate) {
           if (minDate.getMonth() === maxDate.getMonth() && minDate.getFullYear() === maxDate.getFullYear()) {
             dateRange = formatDate(minDate);
           } else {
             dateRange = `${formatDate(minDate)} - ${formatDate(maxDate)}`;
           }
        }

        // Monthly totals calculation
        const monthlyMap = new Map<string, number>();
        records.forEach((r) => {
          if (!r.date) return;
          const year = r.date.getFullYear();
          const month = r.date.getMonth() + 1;
          const key = `${year}-${String(month).padStart(2, '0')}`;
          monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + r.amount);
        });

        const monthlyTotals = monthlyMap.size > 0
            ? Array.from(monthlyMap.entries())
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([label, value]) => ({ label, totalSales: value }))
            : undefined;

        resolve({
            fileName: file.name,
            totalSales,
            totalTransactions: records.length,
            topPerformer: salespersonRankings[0] || { name: 'N/A', totalSales: 0, transactionCount: 0 },
            salespersonRankings,
            buyerRankings,
            dateRange,
            rawCount: records.length,
            reportTitle: 'SAMPLE TEXTILE Sales Dashboard',
            reportDescription: 'Analysis based on TOTAL column.',
            monthlyTotals
        });

      } catch (err: any) {
         console.error('Excel Parse Error:', err);
         reject(new Error('Failed to parse file: ' + (err?.message || 'Unknown error')));
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};