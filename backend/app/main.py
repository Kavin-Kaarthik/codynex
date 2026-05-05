from dotenv import load_dotenv
load_dotenv()

import os
import requests
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client
from datetime import datetime

app = FastAPI(title="Llama Query App")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")
HF_TOKEN = os.environ.get("HF_TOKEN", "")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

HF_API_URL = "https://router.huggingface.co/v1/chat/completions"


class QueryInput(BaseModel):
    query: str


@app.get("/health")
def health():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}


@app.get("/history")
def get_history():
    result = supabase.table("history").select("*").order("created_at", desc=True).limit(50).execute()
    return {"history": result.data}


@app.post("/ask")
def ask(input: QueryInput):
    if not input.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    headers = {
        "Authorization": f"Bearer {HF_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": "meta-llama/Meta-Llama-3-8B-Instruct:preferred",
        "messages": [{"role": "user", "content": input.query}],
        "max_tokens": 1024,
        "temperature": 0.7,
    }

    try:
        hf_response = requests.post(HF_API_URL, headers=headers, json=payload, timeout=60)
        hf_response.raise_for_status()
        data = hf_response.json()
        response_text = data["choices"][0]["message"]["content"]
    except requests.exceptions.Timeout:
        raise HTTPException(status_code=504, detail="Llama API timed out. Please try again.")
    except requests.exceptions.HTTPError as e:
        print(f"HF RAW RESPONSE: {hf_response.text}")
        raise HTTPException(status_code=502, detail=f"Llama API error: {str(e)}")
    except (KeyError, IndexError):
        raise HTTPException(status_code=502, detail="Unexpected response format from Llama API")

    try:
        supabase.table("history").insert({
            "query": input.query,
            "response": response_text,
        }).execute()
    except Exception as e:
        print(f"Supabase insert error: {e}")

    return {"query": input.query, "response": response_text}