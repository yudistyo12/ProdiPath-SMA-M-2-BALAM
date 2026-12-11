import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  BrainCircuit,
  Check,
  CheckCircle2,
  FlaskConical,
  Globe2,
  GraduationCap,
  Info,
  Languages,
  Sparkles,
  UserRound,
} from 'lucide-react';
import api from '../utils/api';
import StarBorder from '../components/StarBorder';

const initialValues = {
  nisn: '',
  nama: '',
  persetujuan_data: false,
  jurusan_sma: 'IPA',
  nilai_matematika: 80,
  nilai_sains: null,
  nilai_sosial: null,
  nilai_bahasa: null,
  nilai_fisika: 80,
  nilai_kimia: 80,
  nilai_biologi: 80,
  nilai_ekonomi: null,
  nilai_geografi: null,
  nilai_sosiologi: null,
  nilai_sejarah: null,
  nilai_bahasa_indonesia: null,
  nilai_bahasa_inggris: null,
  nilai_bahasa_asing: null,
  minat_teknologi: 3,
  minat_seni: 3,
  minat_komunikasi: 3,
  kemampuan_analitis: 3,
};

const indicators = [
  { name: 'nilai_matematika', label: 'Matematika', max: 100, score: true },
  { name: 'nilai_sains', label: 'Sains', max: 100, score: true },
  { name: 'nilai_sosial', label: 'Sosial', max: 100, score: true },
  { name: 'nilai_bahasa', label: 'Bahasa', max: 100, score: true },
  { name: 'nilai_fisika', label: 'Fisika', max: 100, score: true },
  { name: 'nilai_kimia', label: 'Kimia', max: 100, score: true },
  { name: 'nilai_biologi', label: 'Biologi', max: 100, score: true },
  { name: 'nilai_ekonomi', label: 'Ekonomi', max: 100, score: true },
  { name: 'nilai_geografi', label: 'Geografi', max: 100, score: true },
  { name: 'nilai_sosiologi', label: 'Sosiologi', max: 100, score: true },
  { name: 'nilai_sejarah', label: 'Sejarah', max: 100, score: true },
  { name: 'nilai_bahasa_indonesia', label: 'Bahasa Indonesia', max: 100, score: true },
  { name: 'nilai_bahasa_inggris', label: 'Bahasa Inggris', max: 100, score: true },
  { name: 'nilai_bahasa_asing', label: 'Bahasa Asing', max: 100, score: true },
  { name: 'minat_teknologi', label: 'Minat pada teknologi', max: 5 },
  { name: 'minat_seni', label: 'Minat pada seni', max: 5 },
  { name: 'minat_komunikasi', label: 'Minat pada komunikasi', max: 5 },
  { name: 'kemampuan_analitis', label: 'Kemampuan analitis', max: 5 },
];

const subjectFieldsByTrack = {
  IPA: ['nilai_fisika', 'nilai_kimia', 'nilai_biologi'],
  IPS: ['nilai_ekonomi', 'nilai_geografi', 'nilai_sosiologi', 'nilai_sejarah'],
  Bahasa: ['nilai_bahasa_indonesia', 'nilai_bahasa_inggris', 'nilai_bahasa_asing'],
};
const trackOptions = [
  {
    id: 'IPA',
    label: 'Peminatan IPA',
    subjects: 'Matematika, Fisika, Kimia, Biologi',
    icon: FlaskConical,
  },
  {
    id: 'IPS',
    label: 'Peminatan IPS',
    subjects: 'Matematika, Ekonomi, Geografi, Sosiologi, Sejarah',
    icon: Globe2,
  },
  {
    id: 'Bahasa',
    label: 'Peminatan Bahasa',
    subjects: 'Matematika, B. Indonesia, B. Inggris, B. Asing',
    icon: Languages,
  },
];
const allGradeFields = indicators.filter((item) => item.score).map((item) => item.name);
const criterionLabels = {
  jurusan_sma: 'Kesesuaian peminatan SMA',
  nilai_matematika: 'Matematika',
  nilai_fisika: 'Fisika',
  nilai_kimia: 'Kimia',
  nilai_biologi: 'Biologi',
  nilai_ekonomi: 'Ekonomi',
  nilai_geografi: 'Geografi',
  nilai_sosiologi: 'Sosiologi',
  nilai_sejarah: 'Sejarah',
  nilai_bahasa_indonesia: 'Bahasa Indonesia',
  nilai_bahasa_inggris: 'Bahasa Inggris',
  nilai_bahasa_asing: 'Bahasa Asing',
  minat_teknologi: 'Minat teknologi',
  minat_seni: 'Minat seni',
  minat_komunikasi: 'Minat komunikasi',
  kemampuan_analitis: 'Kemampuan analitis',
};

export default function RekomendasiSaw() {
  const [formData, setFormData] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const activeGradeFields = [
    'nilai_matematika',
    ...subjectFieldsByTrack[formData.jurusan_sma],
  ];
  const isIdentityReady = formData.nama.trim().length > 0 && /^[0-9]{10}$/.test(formData.nisn);
  const progressSteps = [
    { number: '1', label: 'Data diri', done: isIdentityReady, active: !isIdentityReady },
    { number: '2', label: 'Nilai rapor', done: isIdentityReady && Boolean(formData.jurusan_sma), active: isIdentityReady && !formData.persetujuan_data },
    { number: '3', label: 'Minat & hasil', done: Boolean(result), active: formData.persetujuan_data && !result },
  ];

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    if (name === 'jurusan_sma') {
      setFormData((current) => {
        const nextValues = { ...current, jurusan_sma: value };
        for (const field of subjectFieldsByTrack[value]) {
          nextValues[field] = current[field] ?? 80;
        }
        return nextValues;
      });
      return;
    }

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox'
        ? checked
        : ['nama', 'nisn'].includes(name)
          ? value
          : Number(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const activeFields = new Set(activeGradeFields);
      const requestData = { ...formData };
      for (const field of allGradeFields) {
        if (!activeFields.has(field)) requestData[field] = null;
      }
      const response = await api.post('/predict/', requestData);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Rekomendasi belum dapat diproses. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="recommendation-page min-h-screen">
      <header className="recommendation-header sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <Link to="/" className="flex items-center gap-3 text-slate-900" aria-label="ProdiPath, kembali ke beranda">
            <span className="recommendation-brand-mark flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border bg-white p-0.5">
              <img src="/sma-m2-logo.png" alt="Logo SMA Muhammadiyah 2 Bandar Lampung" className="h-full w-full object-contain" />
            </span>
            <span>
              <span className="block text-lg font-extrabold leading-tight">ProdiPath</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500 sm:block">SMA Muhammadiyah 2 Bandar Lampung</span>
            </span>
          </Link>
          <Link to="/" className="recommendation-back inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition">
            <ArrowLeft size={16} /> <span className="hidden sm:inline">Kembali ke</span> Beranda
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-11">
        <section className="recommendation-intro mb-8 max-w-3xl sm:mb-10">
          <div className="recommendation-eyebrow mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em]">
            <Sparkles size={14} /> Panduan memilih jurusan
          </div>
          <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
            Kenali pilihan jurusan yang cocok untukmu
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Isi data diri, nilai, dan minatmu. Hasilnya bisa menjadi bahan awal untuk mencari tahu jurusan kuliah.
          </p>
          <div className="recommendation-steps mt-6 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3" aria-label="Langkah pengisian">
            {progressSteps.map((step) => (
              <div
                key={step.number}
                className={`flex items-center gap-2 text-xs font-semibold sm:gap-2.5 sm:text-sm ${
                  step.done ? 'text-emerald-800' : step.active ? 'text-slate-800' : 'text-slate-500'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                    step.done
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : step.active
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'recommendation-step-number'
                  }`}
                >
                  {step.done ? <Check size={14} /> : step.number}
                </span>
                <span className="truncate">{step.label}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)] xl:gap-8">
          <form onSubmit={handleSubmit} className="recommendation-form rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_16px_55px_rgba(15,23,42,0.06)] sm:p-8 lg:p-9">
            <section className="recommendation-section recommendation-identity mb-8 rounded-2xl border p-5 sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="recommendation-section-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <UserRound size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Data diri</h2>
                  <p className="mt-1 text-sm leading-5 text-slate-600">Gunakan nama lengkap dan NISN yang benar.</p>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="nama" className="mb-2 block text-sm font-semibold text-slate-700">Nama lengkap</label>
                  <input
                    id="nama"
                    name="nama"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={formData.nama}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap"
                    className="recommendation-input w-full rounded-xl border bg-white px-4 py-3 text-slate-800 outline-none transition"
                  />
                </div>
                <div>
                  <label htmlFor="nisn" className="mb-2 block text-sm font-semibold text-slate-700">NISN</label>
                  <input
                    id="nisn"
                    name="nisn"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    minLength={10}
                    pattern="[0-9]{10}"
                    title="NISN harus terdiri dari 10 angka."
                    required
                    value={formData.nisn}
                    onChange={handleChange}
                    placeholder="10 digit NISN"
                    className="recommendation-input w-full rounded-xl border bg-white px-4 py-3 text-slate-800 outline-none transition"
                  />
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">NISN terdiri dari 10 angka. Jika ada angka nol di depan, tetap tuliskan.</p>
                </div>
              </div>
            </section>

            <div className="mb-9">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <GraduationCap size={18} className="text-emerald-700" /> Peminatan di SMA
                </span>
                <span className="text-xs text-slate-500">Pilih sesuai jurusan sekolahmu</span>
              </div>
              <div role="radiogroup" aria-label="Peminatan di SMA" className="grid gap-3 sm:grid-cols-3">
                {trackOptions.map((track) => {
                  const Icon = track.icon;
                  const isSelected = formData.jurusan_sma === track.id;
                  return (
                    <label
                      key={track.id}
                      className={`group relative flex cursor-pointer flex-col rounded-2xl border p-4 transition ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/75 shadow-sm ring-2 ring-emerald-500/20'
                          : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="jurusan_sma"
                        value={track.id}
                        checked={isSelected}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                            isSelected
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-100 text-slate-600 group-hover:bg-emerald-100 group-hover:text-emerald-700'
                          }`}
                        >
                          <Icon size={18} />
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isSelected && <Check size={12} />}
                        </span>
                      </div>
                      <span className="mt-3 text-sm font-bold text-slate-900">{track.label}</span>
                      <span className="mt-1 text-xs leading-5 text-slate-500">{track.subjects}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="recommendation-heading mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="recommendation-section-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <BookOpen size={20} />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Nilai rapor</h2>
                  <p className="mt-1 text-sm text-slate-600">Pilih nilai terakhirmu untuk tiap mata pelajaran.</p>
                </div>
              </div>
              <span className="recommendation-chip rounded-full px-3 py-1.5 text-xs font-bold">Rentang 0–100</span>
            </div>
            <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
              {indicators.filter((item) => activeGradeFields.includes(item.name)).map((item) => (
                <SliderField key={item.name} item={item} value={formData[item.name]} onChange={handleChange} />
              ))}
            </div>

            <div className="recommendation-heading mb-5 mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-7">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Minat dan kemampuan</h2>
                <p className="mt-1 text-sm text-slate-600">Geser pilihan sesuai dengan dirimu.</p>
              </div>
              <span className="recommendation-chip rounded-full px-3 py-1.5 text-xs font-bold">Skala 1–5</span>
            </div>
            <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2">
              {indicators.filter((item) => !item.score).map((item) => (
                <SliderField key={item.name} item={item} value={formData[item.name]} onChange={handleChange} />
              ))}
            </div>

            <label className="recommendation-consent mt-8 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm leading-6 text-slate-700">
              <input
                type="checkbox"
                name="persetujuan_data"
                checked={formData.persetujuan_data}
                onChange={handleChange}
                required
                className="recommendation-checkbox mt-1 h-4 w-4 shrink-0"
              />
              <span>
                Saya setuju data diri dan jawaban ini disimpan agar dapat ditinjau oleh pengelola sekolah.
              </span>
            </label>

            {error && (
              <div role="alert" className="recommendation-error mt-6 flex items-start gap-3 rounded-xl border p-4 text-sm">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <StarBorder
              type="submit"
              disabled={loading}
              color="#ffffff"
              trailColor="#facc15"
              duration={3.5}
              direction="clockwise"
              thickness={2}
              radius={12}
              glow={0.75}
              backgroundColor="#047857"
              textColor="#ffffff"
              borderColor="rgb(255 255 255 / 28%)"
              className="recommendation-submit mt-7 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 font-bold text-white transition disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Sedang menyiapkan hasil...
                </>
              ) : (
                <>
                  <Sparkles size={19} /> Lihat rekomendasi
                </>
              )}
            </StarBorder>
          </form>

          <aside className="recommendation-aside space-y-4 xl:sticky xl:top-24">
            <section aria-live="polite" className={`recommendation-result rounded-3xl border p-6 text-center sm:p-8 ${result ? 'has-result' : ''}`}>
              {result ? (
                <>
                  <div className="recommendation-result-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-white">
                    <CheckCircle2 size={30} />
                  </div>
                  <p className="recommendation-result-kicker text-xs font-bold uppercase tracking-[0.16em]">Hasil untuk</p>
                  <h2 className="mt-2 text-lg font-bold text-slate-800">{result.nama}</h2>
                  <p className="mt-5 text-sm font-semibold text-slate-600">Jurusan yang bisa kamu pertimbangkan</p>
                  <h3 className="recommendation-major mt-2 text-2xl font-black leading-tight sm:text-3xl">{result.prediksi}</h3>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    Skor dihitung dengan metode SAW berdasarkan profilmu dan data referensi.
                  </p>
                  {result.peringkat?.length > 0 && (
                    <>
                      <p className="mt-5 text-left text-xs font-semibold text-slate-500">
                        Peringkat alternatif · skor kecocokan
                      </p>
                      <ol className="mt-2 space-y-2.5 text-left">
                        {result.peringkat.map((alternative, index) => (
                          <li
                            key={alternative.program_studi}
                            className={`rounded-xl border p-3.5 transition ${
                              index === 0
                                ? 'border-emerald-300 bg-emerald-50/70 shadow-sm'
                                : 'border-slate-200 bg-white/85'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <span className="text-sm font-bold text-slate-800">
                                  {index + 1}. {alternative.program_studi}
                                </span>
                                {index === 0 && (
                                  <span className="ml-2 inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                                    Teratas
                                  </span>
                                )}
                              </div>
                              <span className="shrink-0 text-sm font-extrabold text-emerald-700">
                                {alternative.skor.toFixed(2)}%
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-emerald-500 transition-all duration-500"
                                style={{ width: `${Math.min(100, Math.max(0, alternative.skor))}%` }}
                              />
                            </div>
                            <p className="mt-1.5 text-xs text-slate-500">
                              Berdasarkan {alternative.jumlah_data} data rujukan
                            </p>
                            <details className="mt-3 border-t border-slate-200/70 pt-2">
                              <summary className="cursor-pointer text-xs font-bold text-emerald-700 hover:text-emerald-900">
                                Lihat rincian skor SAW
                              </summary>
                              <div className="mt-3">
                                <p className="mb-2 text-xs leading-5 text-slate-500">
                                  Bobot tiap kriteria: {(result.bobot_kriteria * 100).toFixed(2)}%.
                                  Skor akhir menjumlahkan kecocokan tiap kriteria dikali bobotnya.
                                </p>
                                <ul className="space-y-2">
                                  {Object.entries(alternative.rincian_kriteria).map(([field, score]) => (
                                    <li key={field} className="flex items-start justify-between gap-3 text-xs">
                                      <span className="text-slate-600">
                                        {criterionLabels[field] || field}
                                      </span>
                                      <span className="shrink-0 text-right font-semibold text-slate-700">
                                        {score.toFixed(2)}% kecocokan
                                        <span className="ml-1 font-normal text-slate-500">
                                          · bobot {(result.bobot_kriteria * 100).toFixed(2)}%
                                        </span>
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </details>
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                  <p className="mt-4 text-left text-xs leading-5 text-slate-500">
                    Jawaban tersimpan.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setResult(null); setError(''); }}
                    className="recommendation-retry mt-6 rounded-lg px-4 py-2 text-sm font-bold transition"
                  >
                    Isi ulang form
                  </button>
                </>
              ) : (
                <>
                  <div className="recommendation-empty-icon mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl">
                    <BrainCircuit size={29} />
                  </div>
                  <p className="recommendation-result-kicker text-xs font-bold uppercase tracking-[0.16em]">Hasil rekomendasi</p>
                  <h2 className="mt-3 text-xl font-bold text-slate-900">Hasilnya akan muncul di sini</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    Lengkapi form di samping, lalu tekan tombol “Lihat rekomendasi”.
                  </p>
                </>
              )}
            </section>

            <section className="recommendation-note rounded-2xl border p-5">
              <div className="flex items-start gap-3">
                <Info size={20} className="mt-0.5 shrink-0 text-amber-700" />
                <p className="text-sm leading-6 text-amber-900/85">
                  Diskusikan hasil ini dengan guru BK sebelum menentukan pilihan.
                </p>
              </div>
            </section>
            <p className="recommendation-privacy px-1 text-xs leading-5 text-slate-500">
              Data diri dan jawabanmu hanya dapat dilihat oleh pengelola sekolah yang berwenang.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SliderField({ item, value, onChange }) {
  const min = item.score ? 0 : 1;
  const progress = Math.round(((Number(value) - min) / (item.max - min)) * 100);

  return (
    <div className="rounded-2xl border border-slate-200/75 bg-slate-50/55 p-3.5 transition hover:border-emerald-200 hover:bg-white">
      <label htmlFor={item.name} className="mb-2.5 flex items-center justify-between gap-3 text-sm font-semibold text-slate-700">
        <span>{item.label}</span>
        <span className="min-w-11 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 text-center text-xs font-extrabold tabular-nums text-emerald-800">
          {item.score ? value : `${value} / 5`}
        </span>
      </label>
      <input
        id={item.name}
        name={item.name}
        type="range"
        min={min}
        max={item.max}
        step="1"
        value={value}
        onChange={onChange}
        style={{ '--range-progress': `${progress}%` }}
        className="recommendation-range h-2 w-full cursor-pointer"
      />
      <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-500">
        <span>{item.score ? '0' : '1 · Rendah'}</span>
        <span>{item.score ? '100' : '5 · Tinggi'}</span>
      </div>
    </div>
  );
}
