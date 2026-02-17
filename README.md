# CPM Crash Optimizer

A production-grade, client-side Project Time-Cost Tradeoff Visualizer built with React, TypeScript, and React Flow.

## ✨ Features

- **CPM Analysis**: Automatic calculation of Critical Path, Slopes, and Float.
- **Step-by-Step Crashing**: Interactive crashing engine that optimizes for minimum project total cost (Direct + Indirect).
- **Network Visualization**: Dynamic graph rendering with critical path highlighting using React Flow.
- **PDF Export**: Generate professional reports of the crashing schedule.
- **Modern UI**: Clean, responsive interface built with Tailwind CSS and Shadcn-like components.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Building for Production

```bash
npm run build
```

## 🏗 Tech Stack

- **Framework**: React 18 + Vite
- **Language**: TypeScript (Strict Mode)
- **State Management**: Zustand
- **Visualization**: React Flow + Dagre (Auto-layout)
- **Styling**: Tailwind CSS + CLSX
- **Validation**: Zod + React Hook Form
- **Utilities**: jsPDF, lucide-react

## 📝 License

MIT
