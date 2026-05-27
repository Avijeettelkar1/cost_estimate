# BOM Cost Estimator

AI-powered Bill of Materials cost estimation tool. Upload a CSV or Excel BOM file and get instant cost estimates, cost drivers, and risk flags powered by GPT-4o-mini.

**Built to demonstrate engineering cost intelligence — inspired by industrial AI tools like MAiQ's Cost AI product.**

![BOM Cost Estimator Screenshot](docs/screenshot.png)

---

## Features

- **Upload CSV or Excel** BOM files (up to 50 line items)
- **AI-powered cost estimation** per item using GPT-4o-mini with real industrial pricing context
- **Cost flags**: Normal / Review / Critical — color-coded in the table
- **Confidence scores**: High / Medium / Low per estimate
- **Cost driver explanations** for every item
- **KPI summary cards**: total cost, item count, critical flags, top cost item
- **Sortable, filterable table** with column sort on any field
- **CSV export** of full results

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite |
| Backend | Python FastAPI |
| AI | OpenAI GPT-4o-mini |
| Data | Pandas (CSV + Excel parsing) |

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- An OpenAI API key

---

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
# source venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Set up environment
copy .env.example .env
# Edit .env and add your OpenAI API key

# Start the API server
uvicorn main:app --reload --port 8000
```

The API will be running at `http://localhost:8000`.  
Health check: `http://localhost:8000/health`

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## BOM File Format

Your CSV or Excel file must have these columns:

| Column | Required | Description |
|--------|----------|-------------|
| `part_number` | Yes | Unique part identifier |
| `description` | Yes | Part description |
| `quantity` | Yes | Number of units |
| `unit` | Yes | Unit type (pcs, m, kg, etc.) |
| `material` | Yes | Material type |
| `supplier` | No | Preferred supplier |
| `notes` | No | Additional context |

A sample file is included: `sample_bom.csv`

---

## API Reference

### `POST /api/analyze`

Upload a BOM file for analysis.

**Request:** `multipart/form-data` with field `file` (CSV or Excel, max 50 rows)

**Response:**
```json
{
  "items": [
    {
      "part_number": "MTR-001",
      "description": "3-Phase Induction Motor 7.5kW",
      "quantity": 2,
      "unit": "pcs",
      "material": "Steel/Copper",
      "unit_cost_eur": 450.00,
      "total_cost_eur": 900.00,
      "cost_driver": "Motor windings and laminated core are copper/steel intensive; 7.5kW class commands premium over fractional motors",
      "confidence": "high",
      "cost_flag": "normal"
    }
  ],
  "summary": {
    "total_cost_eur": 12450.00,
    "item_count": 15,
    "critical_count": 1,
    "review_count": 3,
    "top_cost_item": { ... }
  }
}
```

---

## Project Structure

```
bom-cost-estimator/
├── backend/
│   ├── main.py           # FastAPI app, routes
│   ├── estimator.py      # BOM parsing + GPT-4o-mini cost logic
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── SummaryCards.jsx
│   │   │   └── CostTable.jsx
│   │   └── utils/
│   │       └── export.js
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── sample_bom.csv
```

---

## Author

**Avijeet Rajeev Telkar** — [linkedin.com/in/avijeet-telkar](https://linkedin.com/in/avijeet-telkar) | [Portfolio](https://avijeettelkarportfolio.netlify.app/)
