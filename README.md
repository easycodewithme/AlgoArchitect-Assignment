# Commodity Price Index Dashboard

A full-stack assignment project that visualizes the **Global Price Index of All Commodities** using a FastAPI backend and a Next.js (App Router) frontend with ApexCharts.

![Commodity Dashboard Demo](./image.png)

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript, ApexCharts, Tailwind CSS
- **Backend**: FastAPI, httpx, python-dotenv
- **Data Source**: Alpha Vantage `ALL_COMMODITIES` endpoint (monthly interval)

---

## Project Structure

```text
assignment_algoarchitect/
├─ backend-app/        # FastAPI backend
│  ├─ main.py          # API application entrypoint
│  ├─ requirements.txt # Python dependencies
│  └─ .env / .env.example
├─ frontend-app/       # Next.js frontend
│  ├─ app/             # App Router pages and components
│  └─ package.json     # JS dependencies and scripts
├─ image.png           # Dashboard screenshot used in this README
└─ README.md           # (this file)
```

---

## Backend (FastAPI) Setup

### 1. Prerequisites

- Python **3.8+**
- `pip`

### 2. Create and activate a virtual environment

```bash
# from assignment_algoarchitect/
cd backend-app

# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

```bash
# inside backend-app/
# create your .env file (you can copy from the example)
cp .env.example .env  # on Windows you can create it manually
```

Edit `.env` and set your Alpha Vantage API key:

```env
ALPHA_VANTAGE_API_KEY=your_real_api_key
# optional overrides
# ALPHA_VANTAGE_BASE_URL=https://www.alphavantage.co
# ALLOWED_ORIGINS=http://localhost:3000
```

### 5. Run the backend server

```bash
uvicorn main:app --reload
```

The API will be available at: `http://localhost:8000`

### 6. Available endpoints

- `GET /` – Health check / welcome message
- `GET /api/commodities` – Returns normalized commodity index data:
  - `name`, `interval`, `unit`
  - `data[]` with `{ date: string, value: string }`

The backend:

- Loads configuration from environment variables.
- Uses **async httpx** to call Alpha Vantage.
- Validates responses with **Pydantic** models (`CommodityResponse`, `CommodityDataPoint`).
- Maps provider / network errors to appropriate HTTP status codes (e.g. `502 Bad Gateway`).

---

## Frontend (Next.js) Setup

### 1. Prerequisites

- Node.js **18+**
- npm (or yarn / pnpm)

### 2. Install dependencies

```bash
# from assignment_algoarchitect/
cd frontend-app
npm install
# or: yarn install
```

### 3. Run the development server

Make sure the backend is already running on `http://localhost:8000`, then:

```bash
npm run dev
# or: yarn dev
```

The dashboard will be available at: `http://localhost:3000`

### 4. Frontend features

- Dark-themed **Commodity Dashboard** with:
  - Time range filters: 1M, 3M, 6M, 1Y, 2Y, 5Y, All
  - Chart types: Area, Line, Bar
  - Data view modes: Normal, Percentage, Logarithmic
- ApexCharts integration using a client-only wrapper to avoid SSR issues.
- Robust data handling on the client:
  - Filters out non-numeric values (e.g. `"."`) from the API response.
  - Prevents `NaN` values from reaching ApexCharts.
- Additional UI sections:
  - **About This Data** description card
  - **Users** table with status filters (All, Active, Pending)

---

## Running the Full Stack Locally

1. **Start the backend**
   - From `backend-app/`, activate the virtualenv and run `uvicorn main:app --reload`.
2. **Start the frontend**
   - From `frontend-app/`, run `npm run dev`.
3. Open `http://localhost:3000` in your browser.

The frontend will call `http://localhost:8000/api/commodities` to populate the chart.

---

## Notes for Reviewers / Assignment

- The backend follows common FastAPI best practices:
  - Environment-driven configuration for API keys and CORS.
  - Async HTTP client (`httpx.AsyncClient`) for external API calls.
  - Strongly typed Pydantic response models exposed via `response_model`.
  - Centralized normalization of third-party data with explicit error handling.
- The frontend focuses on clear UX:
  - Single-page dashboard layout with dark theme.
  - Multiple filters and chart modes for exploring the time series.
  - Defensive data handling to keep charts stable even when the upstream API returns missing values.
