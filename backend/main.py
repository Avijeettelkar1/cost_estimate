import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from estimator import parse_bom, estimate_costs, generate_summary

app = FastAPI(title="BOM Cost Estimator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/analyze")
async def analyze_bom(
    file: UploadFile = File(...),
    provider: str = Form("openai"),
    api_key: str = Form(...),
):
    provider = provider.lower()
    if provider not in ("openai", "gemini"):
        raise HTTPException(status_code=400, detail="provider must be 'openai' or 'gemini'")

    if not api_key or not api_key.strip():
        raise HTTPException(status_code=400, detail="API key is required")

    allowed = {".csv", ".xlsx", ".xls"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"File must be CSV or Excel. Got: {ext}")

    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")

    try:
        df = parse_bom(contents, file.filename)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not parse file: {e}")

    if df.empty:
        raise HTTPException(status_code=400, detail="BOM file is empty")

    if len(df) > 50:
        df = df.head(50)

    try:
        results = estimate_costs(df, provider=provider, api_key=api_key.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cost estimation failed: {e}")

    summary = generate_summary(results)

    return {"items": results, "summary": summary, "provider": provider}
