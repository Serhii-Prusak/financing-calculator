# Real Estate Financing & Cashflow Simulator

A comprehensive TypeScript-based calculator for analyzing real estate investment financing scenarios, including cashflow projections, tax calculations, and amortization schedules.

## Features

- **Dual Loan Support**: Model financing with up to two different loan sources
- **Comprehensive Tax Calculations**: Including depreciation (AfA), tax returns, and personal tax rates
- **Rate Change Modeling**: Project interest rate changes over time
- **Detailed Cashflow Analysis**: Monthly cashflow projections with visual charts
- **Amortization Schedules**: Track principal and interest payments over time
- **ROI Calculations**: Present value and return on investment metrics
- **Interactive UI**: Adjust all parameters with sliders and inputs

## Project Structure

```
financing-calculator/
├── src/
│   ├── types/              # TypeScript interfaces and types
│   ├── lib/                # Core calculation logic
│   │   ├── calculations.ts # Financial calculations
│   │   ├── formatters.ts   # Number formatting utilities
│   │   └── defaults.ts     # Default configuration values
│   ├── components/         # React UI components
│   └── App.tsx            # Main application entry
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Technologies

- **TypeScript**: Type-safe calculation logic
- **React**: UI framework
- **Recharts**: Data visualization
- **Vite**: Build tool and dev server

## License

MIT

