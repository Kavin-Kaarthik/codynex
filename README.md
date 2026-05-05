# 🦙 Llama Query App

A full-stack app that sends user queries to **Meta Llama 3.1** via Hugging Face and stores every query + response in **Supabase Project 5**.

## Architecture

```
Browser (React + Vite, port 5173)
  ↓  proxy /ask, /history, /health
FastAPI Backend (port 8000)
  ↓                    ↓
Hugging Face       Supabase Project 5
(Llama 3.1)        (history table)
```

## Prerequisites

- Python 3.10+
- Node.js 18+
- A [Hugging Face](https://huggingface.co) account with a token that has access to `meta-llama/Meta-Llama-3.1-8B-Instruct`
- Supabase Project 5 credentials (pre-configured below)

## Supabase Setup

**Project 5** URL: `https://rboaxuozemwliiuyptkr.supabase.co`

The `history` table already exists with this schema:
```sql
id         bigint (auto)
query      text
response   text
created_at timestamptz (default now())
```

## Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Set environment variables
export HF_TOKEN=your_huggingface_token
export SUPABASE_URL=https://rboaxuozemwliiuyptkr.supabase.co
export SUPABASE_KEY=your_supabase_anon_key

# Run
uvicorn app.main:app --reload
```

Backend runs at `http://127.0.0.1:8000`

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

## API Endpoints

| Method | Endpoint   | Description                          |
|--------|------------|--------------------------------------|
| POST   | /ask       | Send a query, get Llama's response   |
| GET    | /history   | Fetch all stored queries from Supabase |
| GET    | /health    | Health check                         |

### POST /ask

**Request:**
```json
{ "query": "What is the capital of France?" }
```

**Response:**
```json
{
  "query": "What is the capital of France?",
  "response": "The capital of France is Paris..."
}
```

## Docker (Backend only)

```bash
cd backend
docker build -t llama-query-backend .
docker run -p 8000:8000 \
  -e HF_TOKEN=your_token \
  -e SUPABASE_URL=https://rboaxuozemwliiuyptkr.supabase.co \
  -e SUPABASE_KEY=your_key \
  llama-query-backend
```
