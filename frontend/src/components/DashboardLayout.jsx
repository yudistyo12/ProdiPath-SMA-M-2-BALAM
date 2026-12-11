import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, BrainCircuit, Database, LayoutDashboard, LogOut, Menu, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const menu = [
  { path: '/dashboard', name: 'Ringkasan', icon: LayoutDashboard },
  { path: '/mahasiswa', name: 'Data Siswa', icon: Users },
  { path: '/import', name: 'Dataset', icon: Database },
];

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentPage = menu.find((item) => item.path === location.pathname)?.name || 'Panel Pengelola';

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        aria-label="Navigasi pengelola"
        className={`dashboard-sidebar fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-slate-200 transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5">
          <Link to="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-white p-0.5 shadow-sm">
              <img src="/sma-m2-logo.png" alt="Logo SMA Muhammadiyah 2 Bandar Lampung" className="h-full w-full object-contain" />
            </span>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">ProdiPath</p>
              <p className="text-[11px] font-medium text-slate-500">PANEL PENGELOLA</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu navigasi"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Menu utama</p>
          <nav className="space-y-1.5">
            {menu.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition ${
                    isActive
                      ? 'bg-emerald-50 font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-200/70'
                      : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <Icon size={19} className={isActive ? 'text-emerald-700' : 'text-slate-400'} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <Link
            to="/prediksi"
            className="dashboard-sidebar-cta mt-8 flex items-center justify-between rounded-2xl p-4 text-white transition"
          >
            <span>
              <span className="flex items-center gap-2 text-sm font-bold"><BrainCircuit size={17} /> Form rekomendasi</span>
              <span className="mt-1 block text-xs text-emerald-100/75">Lihat tampilan siswa</span>
            </span>
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 rounded-xl border border-slate-100 bg-white/80 p-3">
            <p className="truncate text-sm font-bold text-slate-800">{user?.username}</p>
            <p className="mt-0.5 text-xs capitalize text-slate-500">{user?.role === 'admin' ? 'Administrator' : user?.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </aside>

      <main className="dashboard-main min-w-0 flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur sm:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">ProdiPath</p>
              <h1 className="mt-0.5 text-lg font-bold text-slate-900">{currentPage}</h1>
            </div>
          </div>

          <Link
            to="/prediksi"
            className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 sm:inline-flex"
          >
            Tampilan siswa <ArrowUpRight size={14} />
          </Link>
        </header>
        <div className="mx-auto max-w-7xl p-4 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
