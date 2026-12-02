USE metopen_db;

ALTER TABLE questionnaire_data
    ADD COLUMN nilai_fisika TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_kimia TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_biologi TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_ekonomi TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_geografi TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_sosiologi TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_sejarah TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_bahasa_indonesia TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_bahasa_inggris TINYINT UNSIGNED NULL,
    ADD COLUMN nilai_bahasa_asing TINYINT UNSIGNED NULL,
    ADD CONSTRAINT chk_nilai_fisika CHECK (nilai_fisika <= 100),
    ADD CONSTRAINT chk_nilai_kimia CHECK (nilai_kimia <= 100),
    ADD CONSTRAINT chk_nilai_biologi CHECK (nilai_biologi <= 100),
    ADD CONSTRAINT chk_nilai_ekonomi CHECK (nilai_ekonomi <= 100),
    ADD CONSTRAINT chk_nilai_geografi CHECK (nilai_geografi <= 100),
    ADD CONSTRAINT chk_nilai_sosiologi CHECK (nilai_sosiologi <= 100),
    ADD CONSTRAINT chk_nilai_sejarah CHECK (nilai_sejarah <= 100),
    ADD CONSTRAINT chk_nilai_bahasa_indonesia CHECK (nilai_bahasa_indonesia <= 100),
    ADD CONSTRAINT chk_nilai_bahasa_inggris CHECK (nilai_bahasa_inggris <= 100),
    ADD CONSTRAINT chk_nilai_bahasa_asing CHECK (nilai_bahasa_asing <= 100);
