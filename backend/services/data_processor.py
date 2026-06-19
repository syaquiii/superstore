"""
data_processor.py — Core Pandas analysis engine for Superstore dataset.
All business logic lives here, NOT in the frontend.

Data flow:
  1. Raw CSV   -> data/raw/
  2. Preprocess -> scripts/preprocess.py
  3. Processed  -> data/processed/superstore_processed.csv  (this file loads it)
"""
import os
import pandas as pd
import numpy as np
from functools import lru_cache

# Primary: load pre-processed data (output of scripts/preprocess.py)
PROCESSED_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'processed', 'superstore_processed.csv')
# Fallback: load raw data if processed doesn't exist yet
RAW_PATH = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'superstore.csv')

# Global DataFrame — loaded once at startup
_df: pd.DataFrame | None = None


def load_data(path: str | None = None) -> pd.DataFrame:
    """
    Load the Superstore dataset.
    Prefers processed CSV (already cleaned & feature-engineered).
    Falls back to raw CSV with inline preprocessing if processed file not found.
    """
    global _df

    # Determine which file to load
    if path:
        target = path
    elif os.path.exists(PROCESSED_PATH):
        target = PROCESSED_PATH
    elif os.path.exists(RAW_PATH):
        target = RAW_PATH
        print("[WARNING] Processed data not found. Loading raw CSV with inline preprocessing.")
        print("          Run 'python scripts/preprocess.py' to generate processed data.")
    else:
        raise FileNotFoundError(
            f"No data file found. Checked:\n  - {PROCESSED_PATH}\n  - {RAW_PATH}"
        )

    df = pd.read_csv(target, encoding='latin-1')

    # Normalize column names (idempotent — safe for both raw & processed)
    df.columns = df.columns.str.strip().str.replace(' ', '_').str.replace('-', '_')

    # Parse dates
    df['Order_Date'] = pd.to_datetime(df['Order_Date'], format='mixed', dayfirst=False)
    df['Ship_Date'] = pd.to_datetime(df['Ship_Date'], format='mixed', dayfirst=False)

    # Ensure derived columns exist (processed CSV already has them, raw does not)
    if 'Revenue' not in df.columns:
        df['Revenue'] = df['Sales']
    if 'Margin' not in df.columns:
        df['Margin'] = np.where(df['Revenue'] != 0, (df['Profit'] / df['Revenue']) * 100, 0)
    if 'Discount_Pct' not in df.columns:
        df['Discount_Pct'] = df['Discount'] * 100
    if 'Year_Month' not in df.columns:
        df['Year_Month'] = df['Order_Date'].dt.to_period('M').astype(str)
    if 'Year' not in df.columns:
        df['Year'] = df['Order_Date'].dt.year
    if 'Discount_Bucket' not in df.columns:
        df['Discount_Bucket'] = pd.cut(
            df['Discount_Pct'],
            bins=[-0.1, 0, 10, 20, 30, 100],
            labels=['0%', '1-10%', '11-20%', '21-30%', '30%+']
        )

    _df = df
    is_processed = 'processed' in target.replace('\\', '/')
    label = "processed" if is_processed else "raw (fallback)"
    print(f"Loaded {len(df)} rows from {label} data: {target}")
    return df


def get_df() -> pd.DataFrame:
    """Get the cached DataFrame, loading if needed."""
    global _df
    if _df is None:
        load_data()
    return _df


def reload_data(path: str | None = None) -> pd.DataFrame:
    """Force reload (e.g. after CSV upload)."""
    global _df
    _df = None
    return load_data(path)


# ──────────────────────────────────────────────
# 1. SUMMARY — KPI cards + category breakdown
# ──────────────────────────────────────────────
def get_summary() -> dict:
    df = get_df()
    total_revenue = float(df['Revenue'].sum())
    total_profit = float(df['Profit'].sum())
    total_orders = int(df['Order_ID'].nunique())
    avg_discount = float(df['Discount_Pct'].mean())
    overall_margin = float((total_profit / total_revenue) * 100) if total_revenue else 0

    # Revenue & Profit per category
    cat_stats = df.groupby('Category').agg(
        revenue=('Revenue', 'sum'),
        profit=('Profit', 'sum'),
        orders=('Order_ID', 'nunique'),
        avg_discount=('Discount_Pct', 'mean'),
    ).reset_index()
    cat_stats['margin'] = np.where(
        cat_stats['revenue'] != 0,
        (cat_stats['profit'] / cat_stats['revenue']) * 100, 0
    )
    category_data = cat_stats.round(2).to_dict(orient='records')

    # Discount bucket distribution
    bucket_counts = df['Discount_Bucket'].value_counts().sort_index()
    discount_distribution = [
        {"bucket": str(k), "count": int(v)}
        for k, v in bucket_counts.items()
    ]

    return {
        "total_revenue": round(total_revenue, 2),
        "total_profit": round(total_profit, 2),
        "total_orders": total_orders,
        "avg_discount": round(avg_discount, 2),
        "overall_margin": round(overall_margin, 2),
        "categories": category_data,
        "discount_distribution": discount_distribution,
    }


# ──────────────────────────────────────────────
# 2. CATEGORY DETAIL
# ──────────────────────────────────────────────
def get_category_detail(category: str) -> dict:
    df = get_df()
    cat_df = df[df['Category'] == category]
    if cat_df.empty:
        return {"error": f"Category '{category}' not found"}

    # Stats per discount bucket
    bucket_stats = cat_df.groupby('Discount_Bucket', observed=True).agg(
        avg_profit=('Profit', 'mean'),
        avg_margin=('Margin', 'mean'),
        total_revenue=('Revenue', 'sum'),
        order_count=('Order_ID', 'nunique'),
    ).reset_index()
    bucket_stats['Discount_Bucket'] = bucket_stats['Discount_Bucket'].astype(str)
    bucket_data = bucket_stats.round(2).to_dict(orient='records')

    # Sub-category breakdown
    sub_stats = cat_df.groupby('Sub_Category').agg(
        revenue=('Revenue', 'sum'),
        profit=('Profit', 'sum'),
        avg_discount=('Discount_Pct', 'mean'),
        order_count=('Order_ID', 'nunique'),
    ).reset_index()
    sub_stats['margin'] = np.where(
        sub_stats['revenue'] != 0,
        (sub_stats['profit'] / sub_stats['revenue']) * 100, 0
    )
    sub_stats = sub_stats.sort_values('revenue', ascending=False)
    sub_data = sub_stats.round(2).to_dict(orient='records')

    return {
        "category": category,
        "total_revenue": round(float(cat_df['Revenue'].sum()), 2),
        "total_profit": round(float(cat_df['Profit'].sum()), 2),
        "avg_discount": round(float(cat_df['Discount_Pct'].mean()), 2),
        "margin": round(float(cat_df['Profit'].sum() / cat_df['Revenue'].sum() * 100), 2),
        "discount_buckets": bucket_data,
        "sub_categories": sub_data,
    }


# ──────────────────────────────────────────────
# 3. SIMULATION — discount impact projection
# ──────────────────────────────────────────────
def simulate_discount(adjustments: dict[str, float]) -> dict:
    """
    adjustments = {"Technology": 0.15, "Furniture": 0.20, "Office Supplies": 0.10}
    Values are target discount rates (0.0 - 1.0).
    Returns projected vs baseline revenue & profit.
    """
    df = get_df()
    results = []

    for category in df['Category'].unique():
        cat_df = df[df['Category'] == category]
        baseline_revenue = float(cat_df['Revenue'].sum())
        baseline_profit = float(cat_df['Profit'].sum())
        baseline_discount = float(cat_df['Discount'].mean())

        new_discount = adjustments.get(category, baseline_discount)

        # Calculate elasticity: how does profit change per unit discount change
        # Using historical correlation within this category
        if cat_df['Discount'].std() > 0:
            correlation = cat_df[['Discount', 'Profit']].corr().iloc[0, 1]
            profit_std = cat_df['Profit'].std()
            discount_std = cat_df['Discount'].std()
            elasticity = correlation * (profit_std / discount_std) if discount_std > 0 else 0
        else:
            elasticity = 0

        discount_change = new_discount - baseline_discount

        # Revenue projection: higher discount → slightly more volume but lower price
        revenue_impact_factor = 1 + (discount_change * 0.5)  # 50% of discount drives volume
        projected_revenue = baseline_revenue * revenue_impact_factor

        # Profit projection: using elasticity
        profit_change = elasticity * discount_change * len(cat_df)
        projected_profit = baseline_profit + profit_change

        delta_revenue = projected_revenue - baseline_revenue
        delta_profit = projected_profit - baseline_profit

        results.append({
            "category": str(category),
            "baseline_revenue": round(float(baseline_revenue), 2),
            "baseline_profit": round(float(baseline_profit), 2),
            "baseline_discount": round(float(baseline_discount * 100), 2),
            "new_discount": round(float(new_discount * 100), 2),
            "projected_revenue": round(float(projected_revenue), 2),
            "projected_profit": round(float(projected_profit), 2),
            "delta_revenue": round(float(delta_revenue), 2),
            "delta_profit": round(float(delta_profit), 2),
            "warning": bool(delta_profit < 0),
            "elasticity": round(float(elasticity), 4),
        })

    total_baseline_profit = sum(r['baseline_profit'] for r in results)
    total_projected_profit = sum(r['projected_profit'] for r in results)
    total_baseline_revenue = sum(r['baseline_revenue'] for r in results)
    total_projected_revenue = sum(r['projected_revenue'] for r in results)

    return {
        "projections": results,
        "total_baseline_revenue": round(float(total_baseline_revenue), 2),
        "total_projected_revenue": round(float(total_projected_revenue), 2),
        "total_baseline_profit": round(float(total_baseline_profit), 2),
        "total_projected_profit": round(float(total_projected_profit), 2),
        "net_profit_change": round(float(total_projected_profit - total_baseline_profit), 2),
    }


def simulate_product_discount(product_name: str, new_discount_pct: float) -> dict:
    """
    Simulate impact for a single specific product.
    Uses category elasticity as a proxy.
    """
    df = get_df()
    prod_df = df[df['Product_Name'] == product_name]
    if prod_df.empty:
        return {"error": "Produk tidak ditemukan"}

    category = prod_df['Category'].iloc[0]
    cat_df = df[df['Category'] == category]

    # Calculate elasticity for the category as a proxy
    if cat_df['Discount'].std() > 0:
        correlation = cat_df[['Discount', 'Profit']].corr().iloc[0, 1]
        profit_std = cat_df['Profit'].std()
        discount_std = cat_df['Discount'].std()
        elasticity = correlation * (profit_std / discount_std) if discount_std > 0 else 0
    else:
        elasticity = 0

    baseline_revenue = float(prod_df['Revenue'].sum())
    baseline_profit = float(prod_df['Profit'].sum())
    baseline_discount = float(prod_df['Discount'].mean())

    new_discount = new_discount_pct / 100
    discount_change = new_discount - baseline_discount

    # Revenue projection: higher discount → slightly more volume but lower price
    revenue_impact_factor = 1 + (discount_change * 0.5)
    projected_revenue = baseline_revenue * revenue_impact_factor

    # Profit projection: using elasticity
    # We scale the elasticity impact by the number of orders for this product
    profit_change = elasticity * discount_change * len(prod_df)
    projected_profit = baseline_profit + profit_change

    return {
        "product_name": product_name,
        "category": category,
        "baseline_revenue": round(baseline_revenue, 2),
        "baseline_profit": round(baseline_profit, 2),
        "baseline_discount": round(baseline_discount * 100, 2),
        "new_discount": round(new_discount_pct, 2),
        "projected_revenue": round(projected_revenue, 2),
        "projected_profit": round(projected_profit, 2),
        "delta_profit": round(projected_profit - baseline_profit, 2),
        "warning": bool(projected_profit - baseline_profit < 0),
    }


# ──────────────────────────────────────────────
# 4. MONTHLY TRENDS
# ──────────────────────────────────────────────
def get_monthly_trends() -> list[dict]:
    df = get_df()
    monthly = df.groupby('Year_Month').agg(
        revenue=('Revenue', 'sum'),
        profit=('Profit', 'sum'),
        avg_discount=('Discount_Pct', 'mean'),
        orders=('Order_ID', 'nunique'),
    ).reset_index()
    monthly = monthly.sort_values('Year_Month')
    monthly = monthly.round(2)

    # Per category per month
    cat_monthly = df.groupby(['Year_Month', 'Category']).agg(
        profit=('Profit', 'sum'),
    ).reset_index()

    pivot = cat_monthly.pivot(index='Year_Month', columns='Category', values='profit').fillna(0).round(2)
    pivot = pivot.reset_index().sort_values('Year_Month')

    return {
        "monthly": monthly.to_dict(orient='records'),
        "category_monthly": pivot.to_dict(orient='records'),
    }


# ──────────────────────────────────────────────
# 5. TOP PRODUCTS
# ──────────────────────────────────────────────
def get_top_products(category: str | None = None, sort_by: str = 'revenue', limit: int = 25) -> list[dict]:
    df = get_df()
    if category:
        df = df[df['Category'] == category]

    products = df.groupby(['Product_Name', 'Category', 'Sub_Category']).agg(
        revenue=('Revenue', 'sum'),
        profit=('Profit', 'sum'),
        quantity=('Quantity', 'sum'),
        avg_discount=('Discount_Pct', 'mean'),
        order_count=('Order_ID', 'nunique'),
    ).reset_index()
    products['margin'] = np.where(
        products['revenue'] != 0,
        (products['profit'] / products['revenue']) * 100, 0
    )

    valid_sorts = {'revenue', 'profit', 'margin', 'avg_discount', 'quantity'}
    if sort_by not in valid_sorts:
        sort_by = 'revenue'

    ascending = sort_by == 'avg_discount'
    products = products.sort_values(sort_by, ascending=ascending).head(limit)
    products = products.round(2)

    return products.to_dict(orient='records')


# ──────────────────────────────────────────────
# 6. AI CONTEXT — formatted stats for the AI analyst
# ──────────────────────────────────────────────
def get_ai_context() -> dict:
    """Return comprehensive stats for AI analysis."""
    df = get_df()
    summary = get_summary()

    # Correlation discount vs profit per category
    correlations = {}
    for cat in df['Category'].unique():
        cat_df = df[df['Category'] == cat]
        if len(cat_df) > 10 and cat_df['Discount'].std() > 0:
            corr = cat_df[['Discount', 'Profit']].corr().iloc[0, 1]
            correlations[cat] = round(corr, 4)

    # Negative margin sub-categories
    sub_stats = df.groupby('Sub_Category').agg(
        revenue=('Revenue', 'sum'),
        profit=('Profit', 'sum'),
        avg_discount=('Discount_Pct', 'mean'),
    ).reset_index()
    sub_stats['margin'] = (sub_stats['profit'] / sub_stats['revenue']) * 100
    negative_margin = sub_stats[sub_stats['margin'] < 0].to_dict(orient='records')

    # Monthly stats for seasonality
    monthly = df.groupby('Year_Month').agg(
        profit=('Profit', 'sum'),
        revenue=('Revenue', 'sum'),
    ).reset_index().sort_values('Year_Month')

    best_month = monthly.loc[monthly['profit'].idxmax()]
    worst_month = monthly.loc[monthly['profit'].idxmin()]

    return {
        "summary": summary,
        "correlations": correlations,
        "negative_margin_subcategories": negative_margin,
        "best_month": {"month": best_month['Year_Month'], "profit": round(float(best_month['profit']), 2)},
        "worst_month": {"month": worst_month['Year_Month'], "profit": round(float(worst_month['profit']), 2)},
        "total_rows": len(df),
        "date_range": f"{df['Order_Date'].min().strftime('%Y-%m-%d')} to {df['Order_Date'].max().strftime('%Y-%m-%d')}",
        "categories": list(df['Category'].unique()),
        "sub_categories": list(df['Sub_Category'].unique()),
    }
