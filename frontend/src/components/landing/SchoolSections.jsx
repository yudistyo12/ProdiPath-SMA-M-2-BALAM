import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  CalendarDays,
  Compass,
  FlaskConical,
  Globe,
  GraduationCap,
  Hash,
  Landmark,
  Languages,
  Mail,
  MapPin,
  Navigation,
  Quote,
  Target,
} from 'lucide-react';
import { schoolProfile, LANDING_SECTIONS } from '../../data/schoolProfile';

const FACT_ICONS = [Award, Hash, Landmark, CalendarDays];
const TRACK_ICONS = { IPA: FlaskConical, IPS: Globe, Bahasa: Languages };
const MARQUEE_ITEMS = [
  'Unggul dalam prestasi',
  'Anggun dalam moral',
  'Terakreditasi A',
  'IPA · IPS · Bahasa',
  'Berakhlak mulia',
  'Berilmu dan berbudaya',
];

function SectionHeading({
  kicker,
  title,
  description,
  align = 'left',
  tone = 'light',
  titleSizeClassName = 'text-3xl sm:text-4xl lg:text-[2.75rem]',
}) {
  const centered = align === 'center';
  return (
    <div className={`${centered ? 'mx-auto text-center' : ''} max-w-2xl`}>
      <p data-reveal className={`school-kicker school-kicker--${tone} ${centered ? 'justify-center' : ''}`}>
        <span className="school-kicker-line" aria-hidden="true" />
        {kicker}
      </p>
      <h2
        data-reveal
        className={`mt-4 ${titleSizeClassName} font-black leading-tight tracking-tight ${
          tone === 'dark' ? 'text-white' : 'text-slate-900'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          data-reveal
          className={`mt-5 text-base leading-7 sm:text-lg sm:leading-8 ${tone === 'dark' ? 'text-emerald-50/80' : 'text-slate-600'}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export default function SchoolSections({ onNavigate }) {
  const { contact } = schoolProfile;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(contact.mapsQuery)}&z=16&output=embed`;
  const mapsLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapsQuery)}`;

  return (
    <div className="school-landing">
      {/* Pita motto berjalan */}
      <div className="school-marquee" aria-hidden="true">
        <div className="school-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
            <span key={`${item}-${index}`} className="school-marquee-item">
              {item}
              <span className="school-marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* Profil sekolah */}
      <section id="profil" className="school-section school-about">
        <div aria-hidden="true" className="school-about-ornament" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:gap-14 sm:px-10 lg:grid-cols-[1fr_1.05fr] lg:gap-20 lg:px-12">
          <div className="relative">
            <div data-image-reveal className="school-about-media">
              <div className="school-about-media-inner">
                <img
                  src="/landing-background.jpe"
                  alt="Gedung SMA Muhammadiyah 2 Bandar Lampung"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="school-floating-card school-floating-card--accreditation">
              <span className="school-floating-icon">
                <Award size={20} />
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-[11px]">Akreditasi</span>
                <span className="block text-xl font-black text-emerald-800 sm:text-2xl">A</span>
              </span>
            </div>

            <div className="school-floating-card school-floating-card--logo">
              <img src="/sma-m2-logo.png" alt="" className="h-9 w-9 object-contain sm:h-11 sm:w-11" decoding="async" />
              <span className="text-xs font-bold leading-4 text-slate-800 sm:text-sm sm:leading-5">
                Persyarikatan
                <span className="block text-emerald-700">Muhammadiyah</span>
              </span>
            </div>
          </div>

          <div>
            <SectionHeading
              kicker="Profil sekolah"
              title={`Mengenal ${schoolProfile.name}`}
              description={schoolProfile.description}
              titleSizeClassName="text-3xl sm:text-4xl lg:text-[2.5rem]"
            />

            <blockquote data-reveal className="school-motto mt-8">
              <Quote size={26} className="school-motto-icon" aria-hidden="true" />
              <p className="text-lg font-bold leading-8 text-emerald-950 sm:text-xl">“{schoolProfile.motto}”</p>
              <footer className="mt-2 text-sm font-semibold text-emerald-700">Moto {schoolProfile.shortName}</footer>
            </blockquote>

            <dl data-reveal-stagger className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {schoolProfile.facts.map((fact, index) => {
                const Icon = FACT_ICONS[index % FACT_ICONS.length];
                return (
                  <div key={fact.label} className="school-fact">
                    <span className="school-fact-icon">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{fact.label}</dt>
                      <dd className="mt-0.5 truncate text-base font-extrabold text-slate-900">{fact.value}</dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        <div data-reveal-stagger className="relative mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-3 px-5 sm:mt-20 sm:gap-4 sm:px-10 lg:grid-cols-4 lg:px-12">
          {[
            { value: 3, suffix: '', label: 'Peminatan SMA', note: 'IPA, IPS, dan Bahasa' },
            { value: 8, suffix: '', label: 'Butir misi sekolah', note: 'Arah pembinaan siswa' },
            { value: 5, suffix: ' hari', label: 'Sekolah per pekan', note: 'Pembelajaran sehari penuh' },
            { value: 11, suffix: '', label: 'Mapel rapor', note: 'Dipakai di ProdiPath' },
          ].map((stat) => (
            <div key={stat.label} className="school-stat">
              <p className="text-3xl font-black tracking-tight text-emerald-800 sm:text-4xl lg:text-5xl">
                <span data-count={stat.value}>{stat.value}</span>
                <span className="text-2xl sm:text-3xl">{stat.suffix}</span>
              </p>
              <p className="mt-2 text-sm font-bold text-slate-800">{stat.label}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visi dan misi */}
      <section id="visi-misi" className="school-section school-vision">
        <div aria-hidden="true" className="school-vision-glow school-vision-glow--one" />
        <div aria-hidden="true" className="school-vision-glow school-vision-glow--two" />
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <SectionHeading
            kicker="Visi & misi"
            title="Arah pendidikan yang kami pegang"
            description="Visi dan misi sekolah menjadi landasan dalam membina siswa agar berprestasi, berakhlak, dan siap menentukan langkah setelah lulus."
            tone="dark"
          />

          <div data-reveal="scale" className="school-vision-card mt-12">
            <span className="school-vision-badge">
              <Target size={18} /> Visi
            </span>
            <p className="mt-5 text-2xl font-extrabold leading-snug text-white sm:text-3xl lg:text-[2.15rem] lg:leading-[1.3]">
              “{schoolProfile.vision}”
            </p>
          </div>

          <div className="mt-14 flex items-center gap-3">
            <span className="school-vision-badge">
              <Compass size={18} /> Misi
            </span>
            <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
          </div>

          <ol data-reveal-stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {schoolProfile.missions.map((mission, index) => (
              <li key={mission} className="school-mission">
                <span className="school-mission-number">{String(index + 1).padStart(2, '0')}</span>
                <p className="mt-4 text-sm leading-6 text-emerald-50/90">{mission}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Program peminatan */}
      <section id="peminatan" className="school-section school-tracks">
        <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <SectionHeading
            kicker="Program peminatan"
            title="Tiga peminatan, banyak jalan menuju kampus impian"
            description="Mata pelajaran di setiap peminatan juga menjadi dasar ProdiPath dalam mencocokkan profilmu dengan alternatif program studi."
            align="center"
          />

          <div data-reveal-stagger className="mt-14 grid gap-6 md:grid-cols-3">
            {schoolProfile.tracks.map((track) => {
              const Icon = TRACK_ICONS[track.code] ?? GraduationCap;
              return (
                <article key={track.code} className={`school-track school-track--${track.code.toLowerCase()}`}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="school-track-icon">
                      <Icon size={26} />
                    </span>
                    <span className="school-track-code">{track.code}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-slate-900">{track.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{track.description}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {track.subjects.map((subject) => (
                      <li key={subject} className="school-track-chip">
                        {subject}
                      </li>
                    ))}
                  </ul>
                  <Link to="/prediksi" className="school-track-link">
                    Cek jurusan untuk {track.code} <ArrowUpRight size={16} />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kontak dan lokasi */}
      <section id="kontak" className="school-section school-contact">
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-12">
          <div>
            <SectionHeading
              kicker="Kontak & lokasi"
              title="Kunjungi sekolah kami"
              description="Punya pertanyaan seputar sekolah atau bimbingan jurusan? Hubungi sekolah atau datang langsung untuk berkonsultasi dengan guru BK."
            />

            <div data-reveal-stagger className="mt-9 space-y-4">
              <div className="school-contact-item">
                <span className="school-contact-icon">
                  <MapPin size={20} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Alamat</p>
                  <p className="mt-1 text-sm font-semibold leading-6 text-slate-800">{contact.address}</p>
                </div>
              </div>
              <a href={`mailto:${contact.email}`} className="school-contact-item school-contact-item--link">
                <span className="school-contact-icon">
                  <Mail size={20} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Email</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">{contact.email}</p>
                </div>
              </a>
              <a
                href={mapsLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="school-contact-item school-contact-item--link"
              >
                <span className="school-contact-icon">
                  <Navigation size={20} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Petunjuk arah</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                    Buka di Google Maps <ArrowUpRight size={15} />
                  </p>
                </div>
              </a>
            </div>
          </div>

          <div data-reveal="right" className="school-map">
            <iframe
              title={`Peta lokasi ${schoolProfile.name}`}
              src={mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>

      {/* Ajakan mencoba rekomendasi */}
      <section className="school-section school-cta-wrap">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
          <div data-reveal="scale" className="school-cta">
            <div aria-hidden="true" className="school-cta-ring school-cta-ring--one" />
            <div aria-hidden="true" className="school-cta-ring school-cta-ring--two" />
            <div className="relative max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-amber-200">Untuk siswa kelas XII</p>
              <h2 className="mt-3 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">
                Siap menemukan jurusan yang paling cocok untukmu?
              </h2>
              <p className="mt-4 text-base leading-7 text-emerald-50/85">
                Isi nilai rapor dan minatmu, lalu lihat tiga alternatif program studi teratas dalam hitungan detik.
              </p>
            </div>
            <div className="relative flex flex-wrap gap-3">
              <Link to="/prediksi" className="school-cta-primary">
                Mulai rekomendasi <ArrowRight size={18} />
              </Link>
              <button type="button" onClick={() => onNavigate?.('profil')} className="school-cta-secondary">
                Pelajari sekolah
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="school-footer">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:px-10 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr] lg:gap-16 lg:px-12">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1">
                <img src="/sma-m2-logo.png" alt="Logo SMA Muhammadiyah 2 Bandar Lampung" className="h-full w-full object-contain" />
              </span>
              <span>
                <span className="block text-lg font-extrabold text-white">ProdiPath</span>
                <span className="block text-xs text-slate-400">{schoolProfile.name}</span>
              </span>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-300">
              Kenali minat dan potensimu untuk menjelajahi pilihan program studi. Gunakan hasil rekomendasi sebagai bahan
              pertimbangan awal dalam merencanakan masa depan.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Jelajahi</h2>
            <nav aria-label="Navigasi bagian bawah" className="mt-4 flex flex-col items-start gap-3 text-sm font-semibold text-slate-300">
              {LANDING_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onNavigate?.(section.id)}
                  className="transition hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
                >
                  {section.label}
                </button>
              ))}
              <Link
                to="/prediksi"
                className="transition hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                Coba rekomendasi
              </Link>
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Hubungi sekolah</h2>
            <div className="mt-4 flex flex-col gap-4 text-sm leading-6 text-slate-300">
              <a
                href={mapsLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 transition hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                <MapPin size={18} className="mt-1 shrink-0 text-emerald-300" />
                <span>{contact.address}</span>
              </a>
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3 transition hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
              >
                <Mail size={18} className="shrink-0 text-emerald-300" />
                <span>{contact.email}</span>
              </a>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 px-6 py-5 sm:px-10 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} ProdiPath · {schoolProfile.name}</p>
            <button type="button" onClick={() => onNavigate?.('top')} className="school-back-to-top gap-2 self-start px-4 sm:self-auto">
              <ArrowUp size={16} />
              <span>Kembali ke atas</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
