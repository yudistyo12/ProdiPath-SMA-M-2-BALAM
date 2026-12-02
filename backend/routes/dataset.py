import io

import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from backend.database import get_db_connection
from backend.routes.auth import require_admin

router = APIRouter(prefix="/api/dataset", tags=["dataset"])

REQUIRED_SCORE_COLUMNS = ["nilai_matematika"]
OPTIONAL_SCORE_COLUMNS = [
    "nilai_sains",
    "nilai_sosial",
    "nilai_bahasa",
]
SUBJECT_SCORE_COLUMNS = [
    "nilai_fisika",
    "nilai_kimia",
    "nilai_biologi",
    "nilai_ekonomi",
    "nilai_geografi",
    "nilai_sosiologi",
    "nilai_sejarah",
    "nilai_bahasa_indonesia",
    "nilai_bahasa_inggris",
    "nilai_bahasa_asing",
]
LIKERT_COLUMNS = [
    "minat_teknologi",
    "minat_seni",
    "minat_komunikasi",
    "kemampuan_analitis",
]
REQUIRED_COLUMNS = [
    "nisn",
    "nama",
    "jurusan_sma",
    *REQUIRED_SCORE_COLUMNS,
    *SUBJECT_SCORE_COLUMNS,
    *LIKERT_COLUMNS,
    "rekomendasi_jurusan",
]
DATA_COLUMNS = [
    "nisn",
    "nama",
    "jurusan_sma",
    *REQUIRED_SCORE_COLUMNS,
    *OPTIONAL_SCORE_COLUMNS,
    *SUBJECT_SCORE_COLUMNS,
    *LIKERT_COLUMNS,
    "rekomendasi_jurusan",
]
MAJOR_TRACKS = {"IPA", "IPS", "Bahasa"}
TRACK_SUBJECT_SCORE_COLUMNS = {
    "IPA": ["nilai_fisika", "nilai_kimia", "nilai_biologi"],
    "IPS": ["nilai_ekonomi", "nilai_geografi", "nilai_sosiologi", "nilai_sejarah"],
    "Bahasa": [
        "nilai_bahasa_indonesia",
        "nilai_bahasa_inggris",
        "nilai_bahasa_asing",
    ],
}


@router.post("/import", dependencies=[Depends(require_admin)])
async def import_dataset(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="File harus berformat CSV.")

    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents), dtype={"nisn": str}, encoding="utf-8-sig")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Gagal membaca CSV: {exc}") from exc

    missing_columns = [column for column in REQUIRED_COLUMNS if column not in df.columns]
    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Kolom CSV tidak lengkap. Kolom yang kurang: {', '.join(missing_columns)}",
        )

    conn = get_db_connection()
    if not conn:
        raise HTTPException(status_code=500, detail="Koneksi database gagal.")

    columns = ", ".join(DATA_COLUMNS)
    placeholders = ", ".join(["%s"] * len(DATA_COLUMNS))
    updates = ", ".join(
        f"{column}=VALUES({column})"
        for column in DATA_COLUMNS
        if column != "nisn"
    )
    query = f"""
        INSERT INTO questionnaire_data
        ({columns}, sumber_data, persetujuan_data)
        VALUES ({placeholders}, 'dataset', FALSE)
        ON DUPLICATE KEY UPDATE
        {updates},
        sumber_data='dataset',
        persetujuan_data=FALSE
    """

    errors = []
    success_count = 0
    cursor = conn.cursor()
    try:
        for index, row in df.iterrows():
            line = index + 2
            try:
                nisn = str(row["nisn"]).strip()
                nama = str(row["nama"]).strip()
                jurusan_sma = str(row["jurusan_sma"]).strip()
                recommendation = str(row["rekomendasi_jurusan"]).strip()
                if not nisn or nisn.lower() == "nan" or not nama or nama.lower() == "nan":
                    raise ValueError("NISN dan nama wajib diisi.")
                if jurusan_sma not in MAJOR_TRACKS:
                    raise ValueError("jurusan_sma harus IPA, IPS, atau Bahasa.")
                if not recommendation or recommendation.lower() == "nan":
                    raise ValueError("rekomendasi_jurusan wajib diisi.")

                values = []
                for column in REQUIRED_SCORE_COLUMNS:
                    value = float(row[column])
                    if not value.is_integer() or not 0 <= value <= 100:
                        raise ValueError(f"{column} harus bilangan bulat 0-100.")
                    values.append(int(value))
                for column in OPTIONAL_SCORE_COLUMNS:
                    value = row.get(column)
                    if pd.isna(value):
                        values.append(None)
                        continue
                    value = float(value)
                    if not value.is_integer() or not 0 <= value <= 100:
                        raise ValueError(f"{column} harus bilangan bulat 0-100.")
                    values.append(int(value))
                for column in SUBJECT_SCORE_COLUMNS:
                    value = row.get(column)
                    if pd.isna(value):
                        if column in TRACK_SUBJECT_SCORE_COLUMNS[jurusan_sma]:
                            raise ValueError(
                                f"{column} wajib diisi untuk peminatan {jurusan_sma}."
                            )
                        values.append(None)
                        continue
                    value = float(value)
                    if not value.is_integer() or not 0 <= value <= 100:
                        raise ValueError(f"{column} harus bilangan bulat 0-100.")
                    values.append(int(value))
                for column in LIKERT_COLUMNS:
                    value = float(row[column])
                    if not value.is_integer() or not 1 <= value <= 5:
                        raise ValueError(f"{column} harus bilangan bulat 1-5.")
                    values.append(int(value))

                cursor.execute(
                    query,
                    (
                        nisn,
                        nama,
                        jurusan_sma,
                        *values,
                        recommendation,
                    ),
                )
                success_count += 1
            except (TypeError, ValueError) as exc:
                errors.append(f"Baris {line}: {exc}")

        conn.commit()
    except Exception as exc:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Gagal menyimpan dataset: {exc}") from exc
    finally:
        cursor.close()
        conn.close()

    return {
        "message": f"Berhasil mengimpor {success_count} data siswa.",
        "errors": errors,
        "success_count": success_count,
    }
