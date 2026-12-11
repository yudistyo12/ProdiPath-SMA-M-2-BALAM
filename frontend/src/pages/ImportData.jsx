import { useState } from 'react';
import { AlertCircle, CheckCircle2, Database, Download, FileSpreadsheet, Info, UploadCloud, X } from 'lucide-react';
import api from '../utils/api';

const templateHeader = [
  'nisn',
  'nama',
  'jurusan_sma',
  'nilai_matematika',
  'nilai_fisika',
  'nilai_kimia',
  'nilai_biologi',
  'nilai_ekonomi',
  'nilai_geografi',
  'nilai_sosiologi',
  'nilai_sejarah',
  'nilai_bahasa_indonesia',
  'nilai_bahasa_inggris',
  'nilai_bahasa_asing',
  'minat_teknologi',
  'minat_seni',
  'minat_komunikasi',
  'kemampuan_analitis',
  'rekomendasi_jurusan',
];

export default function ImportData() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const selectFile = (selectedFile) => {
    setResult(null);
    if (selectedFile && selectedFile.name.toLowerCase().endsWith('.csv')) {
      setFile(selectedFile);
      setError('');
    } else {
      setFile(null);
      setError('Pilih file dengan ekstensi .csv.');
    }
  };

  const handleFileChange = (event) => {
    selectFile(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = () => {
    setFile(null);
    setError('');
    const input = document.getElementById('file-upload');
    if (input) input.value = '';
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Pilih file CSV terlebih dahulu.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/dataset/import', formData);
      setResult(response.data);
      setFile(null);
      const input = document.getElementById('file-upload');
      if (input) input.value = '';
    } catch (err) {
      setError(err.response?.data?.detail || 'Dataset gagal diunggah. Periksa koneksi backend.');
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const content = `${templateHeader.join(',')}\n`;
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template_dataset_rekomendasi_jurusan.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="dashboard-card rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Data referensi SPK dan analisis</p>
        <h2 className="mt-1.5 flex items-center gap-3 text-2xl font-black tracking-tight text-slate-900">
          <span className="dashboard-panel-icon flex h-10 w-10 items-center justify-center rounded-xl">
            <Database size={20} />
          </span>
          Dataset siswa kelas XII
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Isi nilai rapor sesuai peminatan, minat, dan label rekomendasi. Kolom mapel untuk peminatan lain boleh kosong. NISN yang sama akan diperbarui.
        </p>
      </section>

      <section className="dashboard-card rounded-3xl p-5 sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Unggah file CSV</h3>
            <p className="mt-1 text-sm text-slate-500">Pastikan kolom dan nilai sudah mengikuti template.</p>
          </div>
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            <Download size={17} /> Unduh template
          </button>
        </div>

        <div className="relative">
          <label
            htmlFor="file-upload"
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${
              dragging
                ? 'border-emerald-500 bg-emerald-50/80 shadow-inner'
                : file
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : 'border-slate-300 bg-slate-50/70 hover:border-emerald-400 hover:bg-emerald-50/35'
            }`}
          >
            <input id="file-upload" type="file" accept=".csv,text/csv" className="sr-only" onChange={handleFileChange} />
            <span
              className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition ${
                file || dragging ? 'bg-emerald-700 text-white shadow-md shadow-emerald-900/15' : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {file ? <FileSpreadsheet size={27} /> : <UploadCloud size={28} />}
            </span>
            {file ? (
              <>
                <span className="font-bold text-slate-800">{file.name}</span>
                <span className="mt-1 text-sm text-slate-500">{(file.size / 1024).toFixed(1)} KB · Klik atau lepas file baru untuk mengganti</span>
              </>
            ) : (
              <>
                <span className="font-bold text-slate-800">
                  {dragging ? 'Lepaskan file CSV di sini' : 'Klik atau seret file CSV ke sini'}
                </span>
                <span className="mt-1 text-sm text-slate-500">Format data siswa dan label rekomendasi (.csv)</span>
              </>
            )}
          </label>
          {file && (
            <button
              type="button"
              onClick={clearSelectedFile}
              aria-label="Batalkan file terpilih"
              className="absolute right-3 top-3 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 shadow-sm transition hover:bg-red-50 hover:text-red-600"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}
        {result && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <div className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} /> {result.message}</div>
            {result.errors?.length > 0 && (
              <div className="mt-3">
                <p className="font-semibold">Baris yang perlu diperiksa:</p>
                <ul className="mt-1 max-h-32 list-inside list-disc space-y-1 overflow-y-auto text-emerald-900/80">
                  {result.errors.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading}
          className="landing-submit mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300 disabled:bg-none disabled:shadow-none"
        >
          {loading ? 'Mengimpor data...' : 'Unggah dan simpan dataset'}
        </button>
      </section>

      <section className="dashboard-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="dashboard-panel-icon flex h-8 w-8 items-center justify-center rounded-lg">
            <Info size={16} />
          </span>
          <h3 className="text-sm font-bold text-slate-800">Ketentuan kolom</h3>
        </div>
        <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-sm leading-6 text-slate-600 sm:grid-cols-2">
          <li><code className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">nisn, nama</code> harus terisi.</li>
          <li><code className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">jurusan_sma</code>: IPA, IPS, atau Bahasa.</li>
          <li>Nilai akademik: bilangan bulat 0–100.</li>
          <li>Isi mapel sesuai peminatan: IPA, IPS, atau Bahasa.</li>
          <li>Kolom mapel untuk peminatan lain boleh kosong.</li>
          <li>Minat dan kemampuan analitis: bilangan bulat 1–5.</li>
          <li className="sm:col-span-2"><code className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-800">rekomendasi_jurusan</code> adalah label contoh/hasil rujukan.</li>
        </ul>
      </section>
    </div>
  );
}
