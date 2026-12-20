# Sales Dashboard

![React](https://img.shields.io/badge/React-BBFF39?style=flat-square) ![TypeScript](https://img.shields.io/badge/TypeScript-151815?style=flat-square) ![Vite](https://img.shields.io/badge/Vite-151815?style=flat-square) ![Sales analytics](https://img.shields.io/badge/Sales%20analytics-151815?style=flat-square)

Turn Excel orders into interactive sales charts, buyer rankings and side-by-side comparisons.

## Check a sales report

1. Select [sample-sales.xlsx](./sample-sales.xlsx) in the file picker.
2. Confirm **24 orders** and **$51,600** in total sales before narrowing the results.
3. Find the leading buyer in the ranking table, then open the comparison view to explore the differences.

> [!NOTE]
> The workbook contains fictional orders. Sharing copies only the app URL. Anyone reproducing the report needs to load the workbook separately.

## Run locally

Use Node.js 22.13+ or 24 and npm. From the repository root, run

```bash
npm ci --legacy-peer-deps
npm run dev
```

Open the URL printed in the terminal. Run `npm run build` to create a production build.

## Explore the code

- [Excel parser](./utils/excelParser.ts)
- [Comparison view](./components/CompareTab.tsx)

---

[More projects by Mohit](https://github.com/mohitdevbd?tab=repositories)
