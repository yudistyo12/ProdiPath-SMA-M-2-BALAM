import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, BookOpenCheck, ChevronDown, Eye, EyeOff, Menu, Sparkles, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../context/AuthContext';
import SchoolSections from '../components/landing/SchoolSections';
import { LANDING_SECTIONS } from '../data/schoolProfile';

gsap.registerPlugin(ScrollTrigger);

const NAV_OFFSET = 76;

export default function Login() {
  const pageRef = useRef(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [navVisible, setNavVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const scrollToSection = useCallback((id) => {
    setMenuOpen(false);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = prefersReduced ? 'auto' : 'smooth';

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET);
    window.scrollTo({ top, behavior });
  }, []);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        motion: '(prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { motion } = context.conditions;

        // Navbar mengambang muncul setelah melewati hero.
        ScrollTrigger.create({
          trigger: '.landing-hero',
          start: `bottom top+=${NAV_OFFSET + 10}`,
          onEnter: () => setNavVisible(true),
          onLeaveBack: () => {
            setNavVisible(false);
            setMenuOpen(false);
          },
        });

        // Penanda menu aktif sesuai bagian yang sedang dilihat.
        LANDING_SECTIONS.forEach(({ id }) => {
          ScrollTrigger.create({
            trigger: `#${id}`,
            start: 'top center',
            end: 'bottom center',
            onToggle: (self) => {
              if (self.isActive) setActiveSection(id);
            },
            onLeaveBack: (self) => {
              if (self.trigger?.id === LANDING_SECTIONS[0].id) setActiveSection('');
            },
          });
        });

        // Indikator progres scroll.
        gsap.fromTo(
          '.landing-progress',
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } }
        );

        if (!motion) {
          return undefined;
        }

        // Animasi masuk elemen hero yang ringan (hanya opacity & transform).
        gsap.fromTo(
          '[data-auto-reveal]',
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );

        // Reveal tunggal saat elemen masuk viewport.
        const revealFrom = {
          up: { y: 28 },
          left: { x: -32 },
          right: { x: 32 },
          scale: { scale: 0.96, y: 20 },
        };
        gsap.utils.toArray('[data-reveal]').forEach((element) => {
          const direction = element.dataset.reveal || 'up';
          gsap.from(element, {
            autoAlpha: 0,
            ...(revealFrom[direction] ?? revealFrom.up),
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          });
        });

        // Reveal berurutan untuk kumpulan kartu.
        gsap.utils.toArray('[data-reveal-stagger]').forEach((group) => {
          gsap.from(group.children, {
            autoAlpha: 0,
            y: 24,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: group, start: 'top 90%', once: true },
          });
        });

        // Gambar profil muncul halus tanpa repaint clipPath berat.
        gsap.utils.toArray('[data-image-reveal]').forEach((frame) => {
          gsap.fromTo(
            frame,
            { autoAlpha: 0, scale: 0.96 },
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.75,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: frame, start: 'top 88%', once: true },
            }
          );
        });

        // Angka statistik menghitung naik.
        gsap.utils.toArray('[data-count]').forEach((element) => {
          const target = Number(element.dataset.count) || 0;
          const counter = { value: 0 };
          element.textContent = '0';
          gsap.to(counter, {
            value: target,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: element, start: 'top 92%', once: true },
            onUpdate: () => {
              element.textContent = String(Math.round(counter.value));
            },
          });
        });

        return undefined;
      },
      pageRef
    );

    return () => mm.revert();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const account = await login(username.trim(), password);
      navigate(account.role === 'admin' ? '/dashboard' : '/prediksi');
    } catch (err) {
      const isNetworkError = !err.response;
      setError(
        isNetworkError
          ? 'Server ProdiPath belum terhubung. Jalankan backend dan pastikan MySQL aktif, lalu coba lagi.'
          : err.response?.data?.detail || 'Username atau password tidak sesuai.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="landing-root">
      <div aria-hidden="true" className="landing-progress" />

      {/* Navbar mengambang (di luar konten smooth scroll agar tetap fixed) */}
      <header className={`landing-floating-nav ${navVisible ? 'is-visible' : ''}`} aria-hidden={!navVisible}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-3"
            tabIndex={navVisible ? 0 : -1}
            aria-label="Kembali ke atas"
          >
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm">
              <img src="/sma-m2-logo.png" alt="" className="h-full w-full object-contain" />
            </span>
            <span className="text-left">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">ProdiPath</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:block">
                SMA Muhammadiyah 2 Bandar Lampung
              </span>
            </span>
          </button>

          <nav aria-label="Navigasi bagian" className="hidden items-center gap-1 md:flex">
            {LANDING_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                tabIndex={navVisible ? 0 : -1}
                onClick={() => scrollToSection(section.id)}
                className={`landing-floating-link ${activeSection === section.id ? 'is-active' : ''}`}
              >
                {section.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/prediksi"
              tabIndex={navVisible ? 0 : -1}
              className="landing-floating-cta hidden items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white sm:inline-flex"
            >
              Coba rekomendasi <ArrowRight size={16} />
            </Link>
            <button
              type="button"
              tabIndex={navVisible ? 0 : -1}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
              aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className={`landing-mobile-menu md:hidden ${menuOpen ? 'is-open' : ''}`}>
          <div className="min-h-0 overflow-hidden">
          <div className="space-y-1 px-5 pb-4">
            {LANDING_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => scrollToSection(section.id)}
                className={`landing-mobile-link ${activeSection === section.id ? 'is-active' : ''}`}
              >
                {section.label}
              </button>
            ))}
            <Link
              to="/prediksi"
              tabIndex={menuOpen ? 0 : -1}
              className="landing-floating-cta mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white"
            >
              Coba rekomendasi <ArrowRight size={16} />
            </Link>
          </div>
          </div>
        </div>
      </header>

      <main className="landing-page text-white">
        {/* Hero */}
        <section className="landing-hero relative isolate flex min-h-[100svh] flex-col overflow-hidden">
              <div aria-hidden="true" className="landing-hero-media">
                <div className="landing-background" style={{ backgroundImage: "url('/landing-background.jpe')" }} />
              </div>
              <div aria-hidden="true" className="landing-mesh-gradient">
                <div className="mesh-blob mesh-blob--blue" />
                <div className="mesh-blob mesh-blob--cyan" />
                <div className="mesh-blob mesh-blob--violet" />
                <div className="mesh-blob mesh-blob--sky" />
              </div>
              <div aria-hidden="true" className="landing-overlay" />

              <nav
                data-auto-reveal
                className="landing-nav relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-5"
              >
                <Link to="/" className="flex items-center gap-3" aria-label="ProdiPath beranda">
                  <span className="landing-brand-mark flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg shadow-emerald-950/25">
                    <img src="/sma-m2-logo.png" alt="Logo SMA Muhammadiyah 2 Bandar Lampung" className="h-full w-full object-contain" />
                  </span>
                  <span>
                    <span className="block text-xl font-extrabold tracking-tight">ProdiPath</span>
                    <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300 sm:block">
                      SMA Muhammadiyah 2 Bandar Lampung
                    </span>
                  </span>
                </Link>

                <div className="hidden items-center gap-1 lg:flex">
                  {LANDING_SECTIONS.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => scrollToSection(section.id)}
                      className="landing-hero-link"
                    >
                      {section.label}
                    </button>
                  ))}
                </div>

                <Link
                  to="/prediksi"
                  className="landing-cta inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <span className="hidden sm:inline">Coba</span> rekomendasi <ArrowRight size={15} />
                </Link>
              </nav>

              <div className="landing-content relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-4 py-6 sm:gap-12 sm:px-10 sm:py-9 lg:grid-cols-[1.12fr_0.88fr] lg:gap-16 lg:px-12 lg:py-8">
                <section className="landing-copy max-w-2xl">
                  <div
                    data-auto-reveal
                    className="landing-eyebrow mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold sm:mb-7 sm:px-4 sm:py-2.5 sm:text-sm"
                  >
                    <Sparkles size={15} className="shrink-0" /> Untuk siswa kelas XII SMA Muhammadiyah 2 Bandar Lampung
                  </div>
                  <h1 data-auto-reveal className="text-3xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.45rem]">
                    Sedang mencari
                    <span className="landing-headline-accent block">jurusan kuliah?</span>
                  </h1>
                  <p data-auto-reveal className="mt-4 max-w-xl text-sm leading-6 text-slate-200 sm:mt-6 sm:text-lg sm:leading-8">
                    Isi profil singkatmu untuk melihat jurusan yang bisa kamu pertimbangkan, berdasarkan nilai dan minatmu.
                  </p>

                  <div className="mt-6 grid gap-3 sm:mt-9 sm:grid-cols-3 sm:gap-4">
                    {[
                      ['01', 'Isi data dan nilai'],
                      ['02', 'Pilih minatmu'],
                      ['03', 'Lihat pilihan jurusan'],
                    ].map(([number, label]) => (
                      <div data-auto-reveal key={number} className="landing-step rounded-2xl border p-4">
                        <div className="landing-step-number flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold">
                          {number}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-white">{label}</p>
                      </div>
                    ))}
                  </div>

                  <p
                    data-auto-reveal
                    className="landing-disclaimer mt-7 flex items-start gap-2 text-xs leading-6 text-slate-200 sm:text-sm"
                  >
                    <BookOpenCheck size={18} className="mt-0.5 shrink-0 text-amber-300" />
                    Gunakan hasil sebagai pertimbangan awal dan konsultasikan pilihanmu dengan guru BK.
                  </p>
                </section>

                <section data-auto-reveal className="landing-login rounded-3xl p-6 text-slate-900 sm:p-9 lg:p-10">
                  <div className="mb-7">
                    <p className="landing-login-kicker text-xs font-extrabold uppercase tracking-[0.2em]">Area pengelola</p>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Masuk untuk mengelola data</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Halaman ini khusus untuk pengelola sekolah. Siswa bisa langsung mencoba rekomendasi tanpa masuk.
                    </p>
                  </div>

                  {error && (
                    <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle size={18} className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">
                        Username
                      </label>
                      <input
                        id="username"
                        autoComplete="username"
                        required
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        className="landing-input w-full rounded-xl border px-4 py-3.5 outline-none transition"
                        placeholder="Masukkan username"
                      />
                    </div>
                    <div>
                      <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          className="landing-input w-full rounded-xl border py-3.5 pl-4 pr-12 outline-none transition"
                          placeholder="Masukkan password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="landing-submit flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-bold text-white transition disabled:cursor-wait disabled:opacity-60"
                    >
                      {submitting ? 'Memeriksa akun...' : 'Masuk ke dashboard'}
                      {!submitting && <ArrowRight size={18} />}
                    </button>
                  </form>

                  <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
                    Ingin mencoba sebagai siswa?{' '}
                    <Link to="/prediksi" className="inline-flex items-center gap-1 font-bold text-emerald-700 transition hover:text-emerald-900">
                      Isi profil di sini <ArrowRight size={14} />
                    </Link>
                  </div>
                </section>
              </div>

              <div className="relative z-10 flex justify-center pb-6 pt-2">
                <button type="button" onClick={() => scrollToSection('profil')} className="landing-scroll-cue">
                  <span>Kenali sekolah kami</span>
                  <span className="landing-scroll-cue-icon">
                    <ChevronDown size={18} />
                  </span>
                </button>
              </div>
            </section>

        <SchoolSections onNavigate={scrollToSection} />
      </main>
    </div>
  );
}
