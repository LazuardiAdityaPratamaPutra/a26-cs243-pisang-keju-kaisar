from contextlib import asynccontextmanager
from pathlib import Path
from typing import List, Optional
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


MODEL_PATH = Path(__file__).parent / "model.joblib"

DEFAULT_FEATURE_COLS = [
    "day_of_week",
    "is_weekend",
    "day_of_month",
    "month",
    "libur_kuliah",
    "is_closed",
    "hari_hujan",
    "lag_1",
    "lag_2",
    "lag_3",
    "lag_7",
    "rolling_mean_7",
]

bundle = None
model = None
feature_cols = DEFAULT_FEATURE_COLS


class ForecastRowInput(BaseModel):
    tanggal: str
    total_sistem: Optional[float] = 0.0
    hari_hujan: bool = False
    libur_kuliah: bool = False
    status_data: str = "lengkap"
    status_tutup: bool = False


class ForecastRequest(BaseModel):
    rows: List[ForecastRowInput]


def load_model():
    global bundle, model, feature_cols
    if not MODEL_PATH.exists():
        raise RuntimeError(f"File model tidak ditemukan di {MODEL_PATH}")

    loaded = joblib.load(MODEL_PATH)
    if isinstance(loaded, dict):
        bundle = loaded
        model = loaded.get("model")
        if loaded.get("feature_columns"):
            feature_cols = list(loaded["feature_columns"])
    else:
        model = loaded

    if model is None:
        raise RuntimeError("Objek model tidak ditemukan di dalam file joblib.")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_model()
    yield


app = FastAPI(title="Pisang Keju Kaisar ML Service", lifespan=lifespan)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_name": bundle.get("model_name") if isinstance(bundle, dict) else type(model).__name__,
        "target_column": bundle.get("target_column") if isinstance(bundle, dict) else None,
        "feature_columns": feature_cols,
        "test_metrics": bundle.get("test_metrics") if isinstance(bundle, dict) else None,
    }


@app.post("/predict")
def predict(payload: ForecastRequest):
    if model is None:
        raise HTTPException(status_code=500, detail="Model belum dimuat.")

    if not payload.rows:
        raise HTTPException(status_code=400, detail="Data rows tidak boleh kosong.")

    df = pd.DataFrame([r.model_dump() for r in payload.rows])
    df["tanggal_dt"] = pd.to_datetime(df["tanggal"])
    df = df.sort_values("tanggal_dt").reset_index(drop=True)

    # Fitur waktu / kalender
    df["day_of_week"] = df["tanggal_dt"].dt.dayofweek.astype(int)
    df["is_weekend"] = df["day_of_week"].isin([5, 6]).astype(int)
    df["day_of_month"] = df["tanggal_dt"].dt.day.astype(int)
    df["month"] = df["tanggal_dt"].dt.month.astype(int)

    # Fitur kondisi operasional
    df["libur_kuliah"] = df["libur_kuliah"].fillna(False).astype(int)
    df["hari_hujan"] = df["hari_hujan"].fillna(False).astype(int)

    status_tutup_bool = df["status_tutup"].fillna(False).astype(bool)
    status_data_str = df["status_data"].fillna("").astype(str).str.lower().str.strip()
    df["is_closed"] = (status_tutup_bool | (status_data_str == "tutup")).astype(int)

    # Seri target historis untuk lag & rolling mean
    # Jika hari tutup / hilang, nilai seri historis di-NaN-kan agar lag/rolling tidak terdistorsi
    valid_series = df["total_sistem"].astype(float).copy()
    invalid_mask = (df["is_closed"] == 1) | (status_data_str == "hilang")
    valid_series[invalid_mask] = np.nan

    df["lag_1"] = valid_series.shift(1)
    df["lag_2"] = valid_series.shift(2)
    df["lag_3"] = valid_series.shift(3)
    df["lag_7"] = valid_series.shift(7)
    df["rolling_mean_7"] = valid_series.shift(1).rolling(window=7, min_periods=1).mean()

    # Isi NaN awal (misalnya di baris paling awal karena belum ada lag_7)
    # Gunakan fallback rata-rata atau nilai terdekat yang tersedia
    fallback_val = float(valid_series.dropna().mean()) if not valid_series.dropna().empty else 0.0
    for col in ["lag_1", "lag_2", "lag_3", "lag_7", "rolling_mean_7"]:
        df[col] = df[col].fillna(df["lag_1"]).fillna(fallback_val)

    try:
        X = df[feature_cols]
        preds = model.predict(X)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Gagal prediksi fitur: {exc}")

    results = []
    for idx, row in df.iterrows():
        pred_val = float(preds[idx])
        if row["is_closed"] == 1:
            pred_val = 0.0
        else:
            pred_val = max(0.0, pred_val)

        results.append({
            "tanggal": row["tanggal"],
            "estimasi_nilai": round(pred_val, 2),
            "total_sistem_aktual": None if pd.isna(row["total_sistem"]) else float(row["total_sistem"]),
            "hari_hujan": bool(row["hari_hujan"]),
            "libur_kuliah": bool(row["libur_kuliah"]),
            "is_closed": bool(row["is_closed"]),
            "status_data": row["status_data"],
        })

    return {
        "model_name": bundle.get("model_name") if isinstance(bundle, dict) else type(model).__name__,
        "target_column": bundle.get("target_column") if isinstance(bundle, dict) else None,
        "test_metrics": bundle.get("test_metrics") if isinstance(bundle, dict) else None,
        "predictions": results,
    }