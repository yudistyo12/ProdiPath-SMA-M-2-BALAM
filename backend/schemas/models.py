from typing import Literal

from pydantic import BaseModel, Field, model_validator

class LoginRequest(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class QuestionnaireData(BaseModel):
    nisn: str = Field(..., min_length=10, max_length=10, pattern=r"^[0-9]{10}$")
    nama: str = Field(..., min_length=1, max_length=100)
    jurusan_sma: Literal["IPA", "IPS", "Bahasa"]
    nilai_matematika: int | None = Field(default=None, ge=0, le=100)
    nilai_sains: int | None = Field(default=None, ge=0, le=100)
    nilai_sosial: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa: int | None = Field(default=None, ge=0, le=100)
    nilai_fisika: int | None = Field(default=None, ge=0, le=100)
    nilai_kimia: int | None = Field(default=None, ge=0, le=100)
    nilai_biologi: int | None = Field(default=None, ge=0, le=100)
    nilai_ekonomi: int | None = Field(default=None, ge=0, le=100)
    nilai_geografi: int | None = Field(default=None, ge=0, le=100)
    nilai_sosiologi: int | None = Field(default=None, ge=0, le=100)
    nilai_sejarah: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_indonesia: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_inggris: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_asing: int | None = Field(default=None, ge=0, le=100)
    minat_teknologi: int = Field(..., ge=1, le=5)
    minat_seni: int = Field(..., ge=1, le=5)
    minat_komunikasi: int = Field(..., ge=1, le=5)
    kemampuan_analitis: int = Field(..., ge=1, le=5)
    rekomendasi_jurusan: str
    sumber_data: Literal["dataset", "kuesioner_web"]
    persetujuan_data: bool

class PredictionRequest(BaseModel):
    nisn: str = Field(..., min_length=10, max_length=10, pattern=r"^[0-9]{10}$")
    nama: str = Field(..., min_length=1, max_length=100)
    jurusan_sma: Literal["IPA", "IPS", "Bahasa"]
    nilai_matematika: int = Field(..., ge=0, le=100)
    nilai_sains: int | None = Field(default=None, ge=0, le=100)
    nilai_sosial: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa: int | None = Field(default=None, ge=0, le=100)
    nilai_fisika: int | None = Field(default=None, ge=0, le=100)
    nilai_kimia: int | None = Field(default=None, ge=0, le=100)
    nilai_biologi: int | None = Field(default=None, ge=0, le=100)
    nilai_ekonomi: int | None = Field(default=None, ge=0, le=100)
    nilai_geografi: int | None = Field(default=None, ge=0, le=100)
    nilai_sosiologi: int | None = Field(default=None, ge=0, le=100)
    nilai_sejarah: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_indonesia: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_inggris: int | None = Field(default=None, ge=0, le=100)
    nilai_bahasa_asing: int | None = Field(default=None, ge=0, le=100)
    minat_teknologi: int = Field(..., ge=1, le=5)
    minat_seni: int = Field(..., ge=1, le=5)
    minat_komunikasi: int = Field(..., ge=1, le=5)
    kemampuan_analitis: int = Field(..., ge=1, le=5)
    persetujuan_data: Literal[True]

    @model_validator(mode="after")
    def require_subject_for_track(self):
        track_subjects = {
            "IPA": ("nilai_fisika", "nilai_kimia", "nilai_biologi"),
            "IPS": (
                "nilai_ekonomi",
                "nilai_geografi",
                "nilai_sosiologi",
                "nilai_sejarah",
            ),
            "Bahasa": (
                "nilai_bahasa_indonesia",
                "nilai_bahasa_inggris",
                "nilai_bahasa_asing",
            ),
        }
        missing_fields = [
            field
            for field in track_subjects[self.jurusan_sma]
            if getattr(self, field) is None
        ]
        if missing_fields:
            raise ValueError(
                f"Nilai {', '.join(missing_fields)} wajib diisi untuk peminatan "
                f"{self.jurusan_sma}."
            )
        return self
