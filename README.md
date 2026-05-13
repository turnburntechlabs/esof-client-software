# ESOF — Client Master

A full-featured React web application that replaces the Excel Client Master sheet with a live UI — including all formulas, dropdowns, conditional highlighting, fee engine, and CSV export.

---

## Quick Start

### Mac / Linux
```bash
# In terminal, navigate to this folder, then:
bash start.sh
```

### Windows
```
Double-click start.bat
```

The app opens automatically at **http://localhost:3000**

> **Requirement:** Node.js v16+ must be installed.  
> Download from: https://nodejs.org

---

## Features

### 📊 Dashboard
- Total AUM, Net Management Fee, Onboarding Rate, Pending to Invest KPIs
- Portfolio deployment progress bar
- AUM by Fund Class (pie chart)
- AUM by Channel (bar chart)
- Inflows by Month (bar chart)
- Monthly fee summary breakdown
- Top clients by AUM

### 👥 Clients Page
- **Sidebar** with live search and filter chips
- **Table view** with all 16 columns, sortable by clicking headers
- **Cards view** for visual browsing
- **Detail panel** (slide-in) with full client profile
- **Add / Edit** client modal with all fields
- **Delete** client with confirmation
- **CSV Export** of current filtered view

### 🧮 Fee Calculator
- Standalone interactive calculator
- Same formula engine as the main table
- Adjust Contribution, Man Fee %, Dist %, Perf Fee % live

---

## Formula Engine

All formulas match the Excel sheet exactly:

| Formula | Source | Description |
|---------|--------|-------------|
| `Units = Contribution / 1,00,000` | Col AT | Units allotted |
| `NAV = Contribution / Units` | Col AU | NAV per unit |
| `AUM = Units × NAV` | Col AV | AUM cross-check |
| `To Invest = Target − Contribution − Commitment` | Col AC | Remaining |
| `Man Fee Annual = Contribution × Man Fee %` | Col AX | Annual fee |
| `Man Fee Monthly = Annual / 12` | Col AY | Monthly fee |
| `Dist Amt = Man Fee M × Dist %` | Col BA | Distributor payout |
| `Net Man Fee = Man Fee M − Dist Amt` | Col BB | Net retained |
| `Perf Fee = Contribution × Perf Fee %` | Col BD | Performance fee |

---

## Project Structure

```
esof-client-master/
├── src/
│   ├── data/
│   │   └── clients.js          ← 26 seeded clients + dropdown options
│   ├── utils/
│   │   ├── formulas.js         ← All Excel formulas + formatters
│   │   └── export.js           ← CSV export logic
│   ├── hooks/
│   │   └── useClients.js       ← State management (search, filter, sort, CRUD)
│   ├── components/
│   │   ├── ui.jsx              ← Shared UI primitives (Button, Badge, Modal…)
│   │   ├── Dashboard.jsx       ← Overview page with charts
│   │   ├── ClientTable.jsx     ← Sortable data table with totals row
│   │   ├── ClientCards.jsx     ← Card grid view
│   │   ├── ClientDetail.jsx    ← Slide-in detail panel + fee engine
│   │   └── ClientForm.jsx      ← Add / Edit modal (all 40+ fields)
│   ├── App.jsx                 ← Routing, Header, pages
│   ├── index.js                ← React entry point
│   └── index.css               ← Design tokens + global styles
├── public/
│   └── index.html
├── package.json
├── start.sh                    ← Mac/Linux launcher
├── start.bat                   ← Windows launcher
└── README.md
```

---

## Data Persistence

Client data is saved to **localStorage** automatically. Changes survive page refresh.  
To reset to the original Excel data, use the reset option in settings.

---

## Conditional Highlighting (mirrors Excel CF)

| Condition | Colour | Excel equivalent |
|-----------|--------|-----------------|
| `app_status` starts with "To Be" | Amber row | CF rule 2 |
| `payment_status = Pending` | Amber row | CF rule 1 |
| Any field contains "Require" | Red badge | CF rule 3 |

---

## Technology

- **React 18** — UI framework  
- **React Router v6** — Navigation  
- **Recharts** — Charts  
- **Lucide React** — Icons  
- **PapaParse** — CSV handling  
- No backend — runs entirely in the browser
