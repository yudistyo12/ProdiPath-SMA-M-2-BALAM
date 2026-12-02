import asyncio
import unittest
from io import BytesIO
from pathlib import Path
from unittest.mock import patch

from fastapi import HTTPException, UploadFile

from backend.main import app
from backend.routes import dataset
from backend.routes.auth import create_access_token, require_admin
from backend.routes.predict import predict_major
from backend.schemas.models import PredictionRequest
from backend.services.saw import rank_majors

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SUBJECT_FIELDS_BY_TRACK = {
    "IPA": ("nilai_fisika", "nilai_kimia", "nilai_biologi"),
    "IPS": ("nilai_ekonomi", "nilai_geografi", "nilai_sosiologi", "nilai_sejarah"),
    "Bahasa": (
        "nilai_bahasa_indonesia",
        "nilai_bahasa_inggris",
        "nilai_bahasa_asing",
    ),
}


def reference_row(track, major, grade=80):
    row = {
        "jurusan_sma": track,
        "nilai_matematika": grade,
        "nilai_sains": None,
        "nilai_sosial": None,
        "nilai_bahasa": None,
        **{
            field: None
            for fields in SUBJECT_FIELDS_BY_TRACK.values()
            for field in fields
        },
        "minat_teknologi": 3,
        "minat_seni": 3,
        "minat_komunikasi": 3,
        "kemampuan_analitis": 3,
        "rekomendasi_jurusan": major,
    }
    for field in SUBJECT_FIELDS_BY_TRACK[track]:
        row[field] = grade
    return row


class FakeCursor:
    def __init__(self, reference_rows=None):
        self.rows = []
        self.queries = []
        self.reference_rows = reference_rows or []

    def execute(self, query, values=None):
        self.queries.append(query)
        if values is not None:
            self.rows.append(values)

    def fetchall(self):
        return self.reference_rows

    def close(self):
        pass


class FakeConnection:
    def __init__(self, reference_rows=None):
        self.fake_cursor = FakeCursor(reference_rows)
        self.committed = False

    def cursor(self, dictionary=False):
        return self.fake_cursor

    def commit(self):
        self.committed = True

    def rollback(self):
        pass

    def close(self):
        pass


class RecommendationFlowTests(unittest.TestCase):
    @staticmethod
    def reference_rows():
        return [
            dict(
                reference_row("IPA", "Teknik Informatika", 85),
                minat_teknologi=5,
                minat_seni=3,
                minat_komunikasi=3,
                kemampuan_analitis=5,
            ),
            dict(
                reference_row("IPA", "Ilmu Komunikasi", 65),
                minat_teknologi=2,
                minat_seni=4,
                minat_komunikasi=5,
                kemampuan_analitis=3,
            ),
        ]

    def test_prediction_returns_a_known_major(self):
        request = PredictionRequest(
            nisn="0081234501",
            nama="Sendy Agus Priyanto",
            jurusan_sma="IPA",
            nilai_matematika=85,
            nilai_sains=None,
            nilai_sosial=None,
            nilai_bahasa=None,
            nilai_fisika=85,
            nilai_kimia=85,
            nilai_biologi=85,
            nilai_ekonomi=None,
            nilai_geografi=None,
            nilai_sosiologi=None,
            nilai_sejarah=None,
            nilai_bahasa_indonesia=None,
            nilai_bahasa_inggris=None,
            nilai_bahasa_asing=None,
            minat_teknologi=5,
            minat_seni=3,
            minat_komunikasi=3,
            kemampuan_analitis=5,
            persetujuan_data=True,
        )
        connection = FakeConnection(self.reference_rows())

        with patch("backend.routes.predict.get_db_connection", return_value=connection):
            result = predict_major(request)

        self.assertIsInstance(result["prediksi"], str)
        self.assertTrue(result["prediksi"])
        self.assertTrue(result["tersimpan"])
        self.assertEqual(result["nisn"], "0081234501")
        self.assertEqual(result["nama"], "Sendy Agus Priyanto")
        self.assertEqual(len(connection.fake_cursor.rows), 1)
        self.assertEqual(connection.fake_cursor.rows[0][5:7], (None, None))
        self.assertEqual(connection.fake_cursor.rows[0][7:10], (85, 85, 85))
        self.assertIn("WHERE sumber_data = 'dataset'", connection.fake_cursor.queries[0])
        self.assertIn("'kuesioner_web'", connection.fake_cursor.queries[1])
        self.assertEqual(
            connection.fake_cursor.queries[1].count("%s"),
            len(connection.fake_cursor.rows[0]),
        )
        self.assertTrue(connection.fake_cursor.rows[0][-1])
        self.assertTrue(connection.committed)
        self.assertEqual(result["metode"], "SAW")
        self.assertEqual(result["prediksi"], "Teknik Informatika")
        self.assertEqual(result["peringkat"][0]["jumlah_data"], 1)
        self.assertAlmostEqual(result["bobot_kriteria"], 1 / 9)

    def test_saw_ranks_closest_reference_profile_first(self):
        profile = self.reference_rows()[0]
        rankings = rank_majors(profile, self.reference_rows())

        self.assertEqual(rankings[0]["program_studi"], "Teknik Informatika")
        self.assertEqual(rankings[0]["skor"], 100.0)
        self.assertEqual(rankings[0]["jumlah_data"], 1)
        self.assertGreater(rankings[0]["skor"], rankings[1]["skor"])

    def test_saw_requires_reference_alternatives(self):
        with self.assertRaisesRegex(ValueError, "belum memiliki alternatif"):
            rank_majors(self.reference_rows()[0], [])

    def test_saw_uses_all_subjects_for_the_selected_track(self):
        reference_rows = [reference_row("IPA", "Teknik Informatika")]
        profile = {
            "jurusan_sma": "IPA",
            "nilai_matematika": 100,
            "nilai_fisika": 60,
            "nilai_kimia": 80,
            "nilai_biologi": 80,
            "minat_teknologi": 5,
            "minat_seni": 1,
            "minat_komunikasi": 3,
            "kemampuan_analitis": 3,
        }

        ranking = rank_majors(profile, reference_rows)[0]

        details = ranking["rincian_kriteria"]
        self.assertEqual(details["jurusan_sma"], 100.0)
        self.assertEqual(details["nilai_matematika"], 80.0)
        self.assertEqual(details["nilai_fisika"], 80.0)
        self.assertEqual(details["nilai_kimia"], 100.0)
        self.assertEqual(details["nilai_biologi"], 100.0)
        for field in (
            "nilai_ekonomi",
            "nilai_geografi",
            "nilai_sosiologi",
            "nilai_sejarah",
            "nilai_bahasa_indonesia",
            "nilai_bahasa_inggris",
            "nilai_bahasa_asing",
        ):
            self.assertNotIn(field, details)
        self.assertEqual(details["minat_teknologi"], 50.0)
        self.assertEqual(details["minat_seni"], 50.0)
        self.assertEqual(details["minat_komunikasi"], 100.0)
        self.assertEqual(details["kemampuan_analitis"], 100.0)
        self.assertAlmostEqual(ranking["skor"], 84.44)

    def test_saw_selects_the_subject_for_each_track(self):
        for track, subjects in SUBJECT_FIELDS_BY_TRACK.items():
            with self.subTest(track=track):
                reference = reference_row(track, "Program Contoh")
                profile = dict(reference)
                profile.pop("rekomendasi_jurusan")
                for field in (
                    field
                    for fields in SUBJECT_FIELDS_BY_TRACK.values()
                    for field in fields
                ):
                    if field not in subjects:
                        profile.pop(field)

                ranking = rank_majors(profile, [reference])[0]
                details = ranking["rincian_kriteria"]

                self.assertTrue(all(details[field] == 100.0 for field in subjects))
                self.assertIn("nilai_matematika", details)
                self.assertEqual(ranking["skor"], 100.0)
                self.assertEqual(len(details), 6 + len(subjects))
                for field in (
                    field
                    for fields in SUBJECT_FIELDS_BY_TRACK.values()
                    for field in fields
                ):
                    if field not in subjects:
                        self.assertNotIn(field, details)

    def test_saw_track_match_uses_alternative_reference_percentage(self):
        reference_rows = [
            reference_row("IPA", "Teknik Informatika"),
            reference_row("IPS", "Teknik Informatika"),
        ]
        profile = dict(reference_rows[0])
        profile.pop("rekomendasi_jurusan")

        ranking = rank_majors(profile, reference_rows)[0]

        self.assertEqual(ranking["rincian_kriteria"]["jurusan_sma"], 50.0)
        self.assertEqual(ranking["jumlah_data"], 1)

    def test_saw_rejects_missing_subject_reference_scores(self):
        reference = reference_row("IPA", "Teknik Informatika")
        reference["nilai_fisika"] = None

        with self.assertRaisesRegex(ValueError, "Nilai Fisika"):
            rank_majors(self.reference_rows()[0], [reference])

    def test_saw_rejects_alternatives_without_matching_track_data(self):
        reference_rows = [
            reference_row("IPA", "Teknik Informatika"),
            reference_row("IPS", "Ilmu Komunikasi"),
        ]

        with self.assertRaisesRegex(ValueError, "Ilmu Komunikasi.*IPA"):
            rank_majors(self.reference_rows()[0], reference_rows)

    def test_saw_ties_alphabetically_by_program_name(self):
        base_row = self.reference_rows()[0]
        reference_rows = [
            dict(base_row, rekomendasi_jurusan="Zeta"),
            dict(base_row, rekomendasi_jurusan="Alpha"),
        ]

        rankings = rank_majors(self.reference_rows()[0], reference_rows)

        self.assertEqual(
            [item["program_studi"] for item in rankings],
            ["Alpha", "Zeta"],
        )

    def test_saw_rejects_missing_reference_column(self):
        reference_row = dict(self.reference_rows()[0])
        reference_row.pop("nilai_fisika")

        with self.assertRaisesRegex(ValueError, "nilai_fisika"):
            rank_majors(self.reference_rows()[0], [reference_row])

    def test_saw_rejects_invalid_reference_track(self):
        reference_row = dict(self.reference_rows()[0])
        reference_row["jurusan_sma"] = "Keagamaan"

        with self.assertRaisesRegex(ValueError, "baris 1 tidak valid"):
            rank_majors(self.reference_rows()[0], [reference_row])

    def test_saw_rejects_invalid_student_profile(self):
        profile = dict(self.reference_rows()[0])
        profile["jurusan_sma"] = "Keagamaan"

        with self.assertRaisesRegex(ValueError, "Profil siswa tidak valid"):
            rank_majors(profile, self.reference_rows())

        profile = dict(self.reference_rows()[0])
        profile.pop("nilai_matematika")

        with self.assertRaisesRegex(ValueError, "Profil siswa tidak lengkap"):
            rank_majors(profile, self.reference_rows())

    def test_prediction_requires_nisn_name_and_data_consent(self):
        with self.assertRaises(ValueError):
            PredictionRequest(
                nisn="123",
                nama="Siswa Contoh",
                jurusan_sma="IPA",
                nilai_matematika=80,
                nilai_sains=80,
                nilai_sosial=80,
                nilai_bahasa=80,
                minat_teknologi=3,
                minat_seni=3,
                minat_komunikasi=3,
                kemampuan_analitis=3,
                persetujuan_data=True,
            )

        with self.assertRaises(ValueError):
            PredictionRequest(
                nisn="0081234501",
                nama="Siswa Contoh",
                jurusan_sma="IPA",
                nilai_matematika=80,
                nilai_sains=80,
                nilai_sosial=80,
                nilai_bahasa=80,
                minat_teknologi=3,
                minat_seni=3,
                minat_komunikasi=3,
                kemampuan_analitis=3,
                persetujuan_data=False,
            )

    def test_prediction_requires_the_grade_for_the_selected_track(self):
        grades_by_track = {
            "IPA": {
                "nilai_fisika": 88,
                "nilai_kimia": 90,
                "nilai_biologi": 85,
            },
            "IPS": {
                "nilai_ekonomi": 88,
                "nilai_geografi": 90,
                "nilai_sosiologi": 85,
                "nilai_sejarah": 82,
            },
            "Bahasa": {
                "nilai_bahasa_indonesia": 88,
                "nilai_bahasa_inggris": 90,
                "nilai_bahasa_asing": 85,
            },
        }
        common_fields = {
            "nisn": "0081234501",
            "nama": "Siswa Contoh",
            "nilai_matematika": 80,
            "nilai_sains": None,
            "nilai_sosial": None,
            "nilai_bahasa": None,
            **{
                field: None
                for fields in SUBJECT_FIELDS_BY_TRACK.values()
                for field in fields
            },
            "minat_teknologi": 3,
            "minat_seni": 3,
            "minat_komunikasi": 3,
            "kemampuan_analitis": 3,
            "persetujuan_data": True,
        }

        for track, grade in grades_by_track.items():
            with self.subTest(track=track):
                PredictionRequest(**{**common_fields, "jurusan_sma": track, **grade})
                incomplete_grade = dict(grade)
                incomplete_grade.pop(next(iter(grade)))
                with self.assertRaises(ValueError):
                    PredictionRequest(
                        **{
                            **common_fields,
                            "jurusan_sma": track,
                            **incomplete_grade,
                        },
                    )

    def test_import_reports_missing_detailed_scores_in_legacy_dataset(self):
        connection = FakeConnection()
        csv_content = (PROJECT_ROOT / "data" / "questionnaire_real.csv").read_bytes()
        upload = UploadFile(
            filename="questionnaire_real.csv",
            file=BytesIO(csv_content),
        )

        with patch.object(dataset, "get_db_connection", return_value=connection):
            with self.assertRaises(HTTPException) as error:
                asyncio.run(dataset.import_dataset(upload))

        self.assertEqual(error.exception.status_code, 400)
        self.assertIn("nilai_fisika", error.exception.detail)
        self.assertEqual(connection.fake_cursor.rows, [])

    def test_import_reports_invalid_score_without_inserting_row(self):
        connection = FakeConnection()
        headers = dataset.REQUIRED_COLUMNS
        row = {
            "nisn": "0000000001",
            "nama": "Siswa Contoh",
            "jurusan_sma": "IPA",
            "nilai_matematika": "101",
            "nilai_fisika": "80",
            "nilai_kimia": "80",
            "nilai_biologi": "80",
            "minat_teknologi": "3",
            "minat_seni": "3",
            "minat_komunikasi": "3",
            "kemampuan_analitis": "3",
            "rekomendasi_jurusan": "Teknik Informatika",
        }
        row.update({field: "" for field in headers if field not in row})
        csv_content = (
            ",".join(headers)
            + "\n"
            + ",".join(row[column] for column in headers)
            + "\n"
        ).encode()
        upload = UploadFile(filename="invalid.csv", file=BytesIO(csv_content))

        with patch.object(dataset, "get_db_connection", return_value=connection):
            result = asyncio.run(dataset.import_dataset(upload))

        self.assertEqual(result["success_count"], 0)
        self.assertEqual(connection.fake_cursor.rows, [])
        self.assertIn("Baris 2", result["errors"][0])

    def test_import_saves_track_specific_subject_scores(self):
        connection = FakeConnection()
        headers = dataset.REQUIRED_COLUMNS
        row = {
            "nisn": "0000000001",
            "nama": "Siswa Contoh",
            "jurusan_sma": "IPA",
            "nilai_matematika": "80",
            "minat_teknologi": "3",
            "minat_seni": "3",
            "minat_komunikasi": "3",
            "kemampuan_analitis": "3",
            "rekomendasi_jurusan": "Teknik Informatika",
            "nilai_fisika": "92",
            "nilai_kimia": "87",
            "nilai_biologi": "89",
        }
        row.update(
            {
                field: ""
                for field in dataset.SUBJECT_SCORE_COLUMNS
                if field not in row
            }
        )
        csv_content = (
            ",".join(headers) + "\n" + ",".join(row[column] for column in headers) + "\n"
        ).encode()
        upload = UploadFile(filename="subject_scores.csv", file=BytesIO(csv_content))

        with patch.object(dataset, "get_db_connection", return_value=connection):
            result = asyncio.run(dataset.import_dataset(upload))

        self.assertEqual(result["success_count"], 1)
        imported_values = connection.fake_cursor.rows[0]
        self.assertEqual(imported_values[7], 92)
        self.assertEqual(imported_values[8:10], (87, 89))
        self.assertTrue(all(value is None for value in imported_values[10:17]))

    def test_import_rejects_out_of_range_subject_scores(self):
        connection = FakeConnection()
        headers = dataset.REQUIRED_COLUMNS
        row = {
            "nisn": "0000000001",
            "nama": "Siswa Contoh",
            "jurusan_sma": "IPA",
            "nilai_matematika": "80",
            "minat_teknologi": "3",
            "minat_seni": "3",
            "minat_komunikasi": "3",
            "kemampuan_analitis": "3",
            "rekomendasi_jurusan": "Teknik Informatika",
            "nilai_fisika": "101",
        }
        row.update({field: "" for field in headers if field not in row})
        csv_content = (
            ",".join(headers)
            + "\n"
            + ",".join(row[column] for column in headers)
            + "\n"
        ).encode()
        upload = UploadFile(filename="invalid_subject_score.csv", file=BytesIO(csv_content))

        with patch.object(dataset, "get_db_connection", return_value=connection):
            result = asyncio.run(dataset.import_dataset(upload))

        self.assertEqual(result["success_count"], 0)
        self.assertEqual(connection.fake_cursor.rows, [])
        self.assertIn("nilai_fisika", result["errors"][0])

    def test_admin_guard_rejects_non_admin_tokens(self):
        token = create_access_token({"sub": "student", "role": "mahasiswa"})

        with self.assertRaises(HTTPException) as error:
            require_admin(token=token)

        self.assertEqual(error.exception.status_code, 403)

    def test_admin_data_routes_declare_bearer_authentication(self):
        schema = app.openapi()
        protected_paths = [
            "/api/dataset/import",
            "/api/students/",
            "/api/students/{nisn}",
            "/api/dashboard/summary",
            "/api/analysis/summary",
        ]

        for path in protected_paths:
            with self.subTest(path=path):
                operation = next(iter(schema["paths"][path].values()))
                self.assertIn("OAuth2PasswordBearer", operation["security"][0])


if __name__ == "__main__":
    unittest.main()
