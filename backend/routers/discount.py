"""
discount.py — FastAPI router for Superstore discount analytics.
Replaces the old sentiment.py router.
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Query
from pydantic import BaseModel
import os
import shutil

from services.data_processor import (
    get_summary,
    get_category_detail,
    simulate_discount,
    get_monthly_trends,
    get_top_products,
    reload_data,
    get_df,
    simulate_product_discount,
)
from services.ai_analyst import analyst

router = APIRouter(prefix="/api", tags=["Discount Analytics"])

UPLOAD_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'superstore.csv')


# ──────────────────────────────────────
# Request/Response Models
# ──────────────────────────────────────
class SimulateRequest(BaseModel):
    adjustments: dict[str, float]  # {"Technology": 0.15, "Furniture": 0.20}


class ChatRequest(BaseModel):
    question: str


class ProductSimulateRequest(BaseModel):
    product_name: str
    new_discount: float


# ──────────────────────────────────────
# 1. GET /api/summary
# ──────────────────────────────────────
@router.get("/summary")
def api_summary():
    """KPI cards + category breakdown + discount distribution."""
    try:
        return get_summary()
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 2. GET /api/category/{cat}
# ──────────────────────────────────────
@router.get("/category/{cat}")
def api_category(cat: str):
    """Detail per category: margin per discount bucket, sub-category breakdown."""
    try:
        result = get_category_detail(cat)
        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 3. POST /api/simulate
# ──────────────────────────────────────
@router.post("/simulate")
def api_simulate(req: SimulateRequest):
    """Simulate discount changes and project revenue/profit impact."""
    try:
        return simulate_discount(req.adjustments)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 3.1 POST /api/simulate-product
# ──────────────────────────────────────
@router.post("/simulate-product")
def api_simulate_product(req: ProductSimulateRequest):
    """Simulate discount change for a single product."""
    try:
        result = simulate_product_discount(req.product_name, req.new_discount)
        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 4. GET /api/trends
# ──────────────────────────────────────
@router.get("/trends")
def api_trends():
    """Monthly revenue, profit, avg discount trends."""
    try:
        return get_monthly_trends()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 5. GET /api/products
# ──────────────────────────────────────
@router.get("/products")
def api_products(
    category: str | None = Query(None),
    sort_by: str = Query("revenue"),
    limit: int = Query(25),
):
    """Top products with filter and sort."""
    try:
        return get_top_products(category=category, sort_by=sort_by, limit=limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 6. POST /api/ai-chat
# ──────────────────────────────────────
@router.post("/ai-chat")
def api_ai_chat(req: ChatRequest):
    """AI-powered business insight from user question."""
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Pertanyaan tidak boleh kosong")
    try:
        answer = analyst.analyze(req.question)
        return {"question": req.question, "answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 7. GET /api/ai-insights
# ──────────────────────────────────────
@router.get("/ai-insights")
def api_ai_insights():
    """4 pre-computed quick insights."""
    try:
        return analyst.get_quick_insights()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 8. POST /api/upload
# ──────────────────────────────────────
@router.post("/upload")
async def api_upload(file: UploadFile = File(...)):
    """Upload a new CSV file and re-process all data."""
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="File harus berformat .csv")
    try:
        with open(UPLOAD_PATH, "wb") as f:
            content = await file.read()
            f.write(content)
        reload_data(UPLOAD_PATH)
        analyst.refresh()
        return {"message": f"File '{file.filename}' berhasil diupload dan diproses.", "rows": len(get_df())}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────
# 9. GET /api/categories (list)
# ──────────────────────────────────────
@router.get("/categories")
def api_categories():
    """List all available categories."""
    try:
        df = get_df()
        return list(df['Category'].unique())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
