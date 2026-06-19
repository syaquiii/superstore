"""
preprocess.py — Data preprocessing pipeline for Superstore dataset.

Reads raw CSV from data/raw/, cleans & engineers features,
and writes the processed result to data/processed/.

Usage:
    python scripts/preprocess.py
"""
import os
import sys
import pandas as pd
import numpy as np

# ── Paths ────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_PATH = os.path.join(BASE_DIR, "data", "raw", "Sample - Superstore.csv")
PROCESSED_DIR = os.path.join(BASE_DIR, "data", "processed")
PROCESSED_PATH = os.path.join(PROCESSED_DIR, "superstore_processed.csv")


def load_raw(path: str) -> pd.DataFrame:
    """Load the raw CSV with appropriate encoding."""
    if not os.path.exists(path):
        print(f"[ERROR] Raw file not found: {path}")
        sys.exit(1)
    df = pd.read_csv(path, encoding="latin-1")
    print(f"[1/6] Loaded {len(df)} rows  ×  {len(df.columns)} columns from raw CSV")
    return df


def normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Standardize column names: strip whitespace, replace spaces/hyphens with _."""
    df.columns = df.columns.str.strip().str.replace(" ", "_").str.replace("-", "_")
    print(f"[2/6] Normalized column names -> {list(df.columns)}")
    return df


def parse_dates(df: pd.DataFrame) -> pd.DataFrame:
    """Parse Order_Date & Ship_Date to datetime."""
    df["Order_Date"] = pd.to_datetime(df["Order_Date"], format="mixed", dayfirst=False)
    df["Ship_Date"] = pd.to_datetime(df["Ship_Date"], format="mixed", dayfirst=False)
    print(f"[3/6] Parsed dates -- range: {df['Order_Date'].min().date()} to {df['Order_Date'].max().date()}")
    return df


def handle_missing_values(df: pd.DataFrame) -> pd.DataFrame:
    """Report & handle missing/null values."""
    missing = df.isnull().sum()
    missing_cols = missing[missing > 0]
    if missing_cols.empty:
        print("[4/6] No missing values found [OK]")
    else:
        print(f"[4/6] Missing values detected:")
        for col, cnt in missing_cols.items():
            pct = cnt / len(df) * 100
            print(f"       - {col}: {cnt} ({pct:.1f}%)")

        # Fill numeric NaN with 0, categorical with 'Unknown'
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        categorical_cols = df.select_dtypes(include=["object"]).columns

        for col in missing_cols.index:
            if col in numeric_cols:
                df[col] = df[col].fillna(0)
            elif col in categorical_cols:
                df[col] = df[col].fillna("Unknown")

        print("       -> Filled numeric NaN with 0, categorical NaN with 'Unknown'")
    return df


def remove_duplicates(df: pd.DataFrame) -> pd.DataFrame:
    """Remove exact duplicate rows."""
    before = len(df)
    df = df.drop_duplicates()
    removed = before - len(df)
    if removed > 0:
        print(f"[4b/6] Removed {removed} duplicate rows ({before} → {len(df)})")
    else:
        print(f"[4b/6] No duplicate rows found [OK]")
    return df


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Create derived columns used by the analytics backend."""
    # Revenue (alias of Sales for clarity)
    df["Revenue"] = df["Sales"]

    # Profit Margin (%)
    df["Margin"] = np.where(
        df["Revenue"] != 0,
        (df["Profit"] / df["Revenue"]) * 100,
        0.0,
    )

    # Discount as percentage
    df["Discount_Pct"] = df["Discount"] * 100

    # Time-based features
    df["Year_Month"] = df["Order_Date"].dt.to_period("M").astype(str)
    df["Year"] = df["Order_Date"].dt.year
    df["Month"] = df["Order_Date"].dt.month
    df["Quarter"] = df["Order_Date"].dt.quarter
    df["Day_of_Week"] = df["Order_Date"].dt.day_name()

    # Shipping duration (days)
    df["Ship_Duration"] = (df["Ship_Date"] - df["Order_Date"]).dt.days

    # Discount buckets
    df["Discount_Bucket"] = pd.cut(
        df["Discount_Pct"],
        bins=[-0.1, 0, 10, 20, 30, 100],
        labels=["0%", "1-10%", "11-20%", "21-30%", "30%+"],
    )

    # Profit flag
    df["Is_Profitable"] = (df["Profit"] > 0).astype(int)

    new_cols = [
        "Revenue", "Margin", "Discount_Pct", "Year_Month", "Year",
        "Month", "Quarter", "Day_of_Week", "Ship_Duration",
        "Discount_Bucket", "Is_Profitable",
    ]
    print(f"[5/6] Engineered {len(new_cols)} new features: {new_cols}")
    return df


def save_processed(df: pd.DataFrame, path: str) -> None:
    """Save processed DataFrame to CSV."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    df.to_csv(path, index=False)
    size_mb = os.path.getsize(path) / (1024 * 1024)
    print(f"[6/6] Saved processed data -> {path}  ({size_mb:.2f} MB, {len(df)} rows)")



def print_summary(df: pd.DataFrame) -> None:
    """Print a quick summary of the processed dataset."""
    print("\n" + "=" * 60)
    print("  PREPROCESSING COMPLETE — DATASET SUMMARY")
    print("=" * 60)
    print(f"  Rows           : {len(df):,}")
    print(f"  Columns        : {len(df.columns)}")
    print(f"  Date Range     : {df['Order_Date'].min().date()} to {df['Order_Date'].max().date()}")
    print(f"  Categories     : {df['Category'].nunique()}  {list(df['Category'].unique())}")
    print(f"  Sub-Categories : {df['Sub_Category'].nunique()}")
    print(f"  Total Revenue  : ${df['Revenue'].sum():,.2f}")
    print(f"  Total Profit   : ${df['Profit'].sum():,.2f}")
    print(f"  Avg Discount   : {df['Discount_Pct'].mean():.2f}%")
    print(f"  Avg Margin     : {df['Margin'].mean():.2f}%")
    print(f"  Avg Ship Days  : {df['Ship_Duration'].mean():.1f} days")
    print("=" * 60)


def main():
    print("=" * 60)
    print("  Superstore Data Preprocessing Pipeline")
    print("=" * 60 + "\n")

    df = load_raw(RAW_PATH)
    df = normalize_columns(df)
    df = parse_dates(df)
    df = handle_missing_values(df)
    df = remove_duplicates(df)
    df = engineer_features(df)
    save_processed(df, PROCESSED_PATH)
    print_summary(df)

    print(f"\n[DONE] Pipeline finished. Processed file ready at:\n  {PROCESSED_PATH}\n")


if __name__ == "__main__":
    main()
