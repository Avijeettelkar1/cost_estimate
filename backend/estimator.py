import json
import pandas as pd
from openai import OpenAI
from google import genai
from google.genai import types

OPENAI_MODEL = "gpt-4o-mini"
GEMINI_MODEL = "gemini-2.0-flash"


def parse_bom(file_bytes: bytes, filename: str) -> pd.DataFrame:
    from io import BytesIO
    buf = BytesIO(file_bytes)
    if filename.endswith(".csv"):
        df = pd.read_csv(buf)
    else:
        df = pd.read_excel(buf)
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]
    return df


def _build_prompt(rows_json: list) -> str:
    return f"""You are an expert cost engineer with deep knowledge of manufacturing components,
materials, and market pricing for industrial engineering applications.

Analyze this Bill of Materials and estimate the unit cost (in EUR) for each component.
Return a JSON object with a single key "items" containing an array. Each array element must have:
- row_index: the index from the input (0-based)
- unit_cost_eur: estimated unit cost in EUR (number, no currency symbol)
- cost_driver: one short sentence explaining the main cost factor
- confidence: "high", "medium", or "low"
- cost_flag: "normal", "review", or "critical" (critical = unusually expensive, review = worth investigating)

Base estimates on:
- Component type and complexity
- Material (steel, aluminum, copper, plastic, etc.)
- Manufacturing process implied by description
- Standard market rates for industrial components

BOM data:
{json.dumps(rows_json, indent=2)}

Return ONLY a valid JSON object. No explanation, no markdown.
"""


def _merge_estimates(estimates: list, rows_json: list) -> list:
    results = []
    for est in estimates:
        idx = est.get("row_index", 0)
        row = rows_json[idx].copy() if idx < len(rows_json) else {}
        qty = float(row.get("quantity", row.get("qty", row.get("menge", 1))) or 1)
        unit_cost = float(est.get("unit_cost_eur", 0))
        row["unit_cost_eur"]  = round(unit_cost, 2)
        row["total_cost_eur"] = round(unit_cost * qty, 2)
        row["cost_driver"]    = est.get("cost_driver", "")
        row["confidence"]     = est.get("confidence", "medium")
        row["cost_flag"]      = est.get("cost_flag", "normal")
        results.append(row)
    return results


def estimate_costs(df: pd.DataFrame, provider: str, api_key: str) -> list[dict]:
    rows_json = df.to_dict(orient="records")
    prompt = _build_prompt(rows_json)

    if provider == "gemini":
        raw = _call_gemini(prompt, api_key)
    else:
        raw = _call_openai(prompt, api_key)

    parsed = json.loads(raw)
    if isinstance(parsed, dict):
        estimates = parsed.get("items", next(iter(parsed.values())))
    else:
        estimates = parsed

    return _merge_estimates(estimates, rows_json)


def _call_openai(prompt: str, api_key: str) -> str:
    client = OpenAI(api_key=api_key)
    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[{"role": "user", "content": prompt}],
        temperature=0,
        response_format={"type": "json_object"},
        max_tokens=4096,
    )
    choice = response.choices[0]
    if choice.finish_reason == "length":
        raise ValueError("OpenAI response was truncated. Try uploading 30 rows or fewer.")
    return choice.message.content.strip()


def _call_gemini(prompt: str, api_key: str) -> str:
    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0,
        ),
    )
    return response.text.strip()


def generate_summary(results: list[dict]) -> dict:
    total = sum(r.get("total_cost_eur", 0) for r in results)
    critical = [r for r in results if r.get("cost_flag") == "critical"]
    review   = [r for r in results if r.get("cost_flag") == "review"]
    top_item = max(results, key=lambda r: r.get("total_cost_eur", 0), default={})

    return {
        "total_cost_eur": round(total, 2),
        "item_count":     len(results),
        "critical_count": len(critical),
        "review_count":   len(review),
        "top_cost_item":  {
            "description":    top_item.get("description", top_item.get("part_name", "—")),
            "total_cost_eur": top_item.get("total_cost_eur", 0),
        },
    }
