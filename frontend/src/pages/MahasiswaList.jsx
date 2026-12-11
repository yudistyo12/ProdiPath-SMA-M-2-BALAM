import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Search, Trash2, Users } from 'lucide-react';
import api from '../utils/api';

const sourceFilters = [
  { id: 'all', label: 'Semua' },
  { id: 'kuesioner_web', label: 'Kuesioner web' },
  { id: 'csv', label: 'Referensi CSV' },
];

const trackBadgeClasses = {
  IPA: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  IPS: 'bg-amber-50 text-amber-800 border-amber-200/70',
  Bahasa: 'bg-teal-50 text-teal-800 border-teal-200/70',
};

export default function MahasiswaList() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/students/', { params: { search: search.trim() || undefined } });
      setStudents(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Gagal memuat data siswa. Periksa koneksi backend dan database.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await api.delete(`/students/${encodeURIComponent(deleteTarget.nisn)}`);
      setDeleteTarget(null);
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.detail || 'Data siswa gagal dihapus.');
    } finally {
      setDeleting(false);
    }
  };

  const webCount = students.filter((student) => student.sumber_data === 'kuesioner_web').length;
  const csvCount = students.length - webCount;
  const visibleStudents = students.filter((student) => {
    if (sourceFilter === 'kuesioner_web') return student.sumber_data === 'kuesioner_web';
    if (sourceFilter === 'csv') return student.sumber_data !== 'kuesioner_web';
    return true;
  });

  return (
    <div className="space-y-6">
      <section className="dashboard-card rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Data referensi SPK</p>
            <h2 className="mt-1.5 flex items-center gap-3 text-2xl font-black tracking-tight text-slate-900">
              <span className="dashboard-panel-icon flex h-10 w-10 items-center justify-center rounded-xl">
                <Users size={20} />
              </span>
              Data Siswa
            </h2>
            <p className="mt-2 text-sm text-slate-500">Tinjau pengisian siswa dari web dan data referensi yang diimpor.</p>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari NISN, nama, atau jurusan..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition hover:border-emerald-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/15"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter sumber data">
            {sourceFilters.map((filter) => {
              const count = filter.id === 'all'
                ? students.length
                : filter.id === 'kuesioner_web'
                  ? webCount
                  : csvCount;
              const isActive = sourceFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSourceFilter(filter.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? 'border-emerald-600 bg-emerald-700 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-800'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs font-medium text-slate-500">
            Menampilkan <span className="font-bold text-slate-800">{visibleStudents.length}</span> data siswa
          </p>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
        </div>
      )}

      <section className="dashboard-card overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="p-4">Siswa</th>
                <th className="p-4">Jurusan SMA</th>
                <th className="p-4">Matematika</th>
                <th className="p-4">Sains</th>
                <th className="p-4">Sosial</th>
                <th className="p-4">Bahasa</th>
                <th className="p-4">Rekomendasi utama</th>
                <th className="p-4">Sumber</th>
                <th className="p-4">Persetujuan</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="10" className="p-12 text-center text-sm text-slate-500">
                    <span className="inline-flex items-center gap-2.5">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700" />
                      Memuat data siswa...
                    </span>
                  </td>
                </tr>
              ) : visibleStudents.length === 0 ? (
                <tr>
                  <td colSpan="10" className="p-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">Belum ada data yang cocok</p>
                    <p className="mt-1 text-xs text-slate-500">Coba ubah kata kunci pencarian atau filter sumber data.</p>
                  </td>
                </tr>
              ) : visibleStudents.map((student) => (
                <tr key={student.nisn} className="transition hover:bg-emerald-50/35">
                  <td className="p-4">
                    <p className="font-bold text-slate-800">{student.nama}</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">NISN {student.nisn}</p>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${
                        trackBadgeClasses[student.jurusan_sma] || 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {student.jurusan_sma}
                    </span>
                  </td>
                  <td className="p-4 text-sm font-semibold tabular-nums text-slate-700">{student.nilai_matematika ?? '—'}</td>
                  <td className="p-4 text-sm font-semibold tabular-nums text-slate-700">{student.nilai_sains ?? '—'}</td>
                  <td className="p-4 text-sm font-semibold tabular-nums text-slate-700">{student.nilai_sosial ?? '—'}</td>
                  <td className="p-4 text-sm font-semibold tabular-nums text-slate-700">{student.nilai_bahasa ?? '—'}</td>
                  <td className="p-4">
                    <span className="inline-flex rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                      {student.rekomendasi_jurusan}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                      student.sumber_data === 'kuesioner_web'
                        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/70'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {student.sumber_data === 'kuesioner_web' ? 'Kuesioner web' : 'Data referensi CSV'}
                    </span>
                  </td>
                  <td className="p-4 text-xs font-semibold text-slate-600">
                    {student.persetujuan_data ? 'Tercatat' : 'Tidak dicatat'}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(student)}
                      aria-label={`Hapus data ${student.nama}`}
                      title="Hapus data siswa"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-emerald-50/40 px-5 py-3.5 text-xs text-slate-600">
          Rekomendasi dari pengisian web tidak digunakan sebagai data referensi SAW; perhitungan hanya memakai baris dari impor CSV.
        </div>
      </section>

      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 id="delete-dialog-title" className="text-lg font-extrabold text-slate-900">
              Hapus data siswa?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Data <span className="font-bold text-slate-800">{deleteTarget.nama}</span> (NISN {deleteTarget.nisn}) akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
