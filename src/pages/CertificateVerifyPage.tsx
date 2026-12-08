import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, ShieldAlert } from 'lucide-react';
import { AchievementMedal } from '@/components/ui/AchievementMedal';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/LogoMark';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatPill } from '@/components/ui/StatPill';
import { ACHIEVEMENT_BADGES, SCIPY_CHAPTERS } from '@/engine/trackRegistry';
import { dataRepo, type CertificateRecord } from '@/lib/dataRepo';
import { usePageMeta } from '@/lib/usePageMeta';

export const CertificateVerifyPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  usePageMeta(
    code ? `Verify ${code} — CodeWithK` : 'Verify Certificate — CodeWithK',
    'Publicly verify CodeWithK issued diplomas and print credential documents.',
  );

  const [loading, setLoading] = useState(true);
  const [cert, setCert] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    dataRepo
      .verifyCertificateByCode(code ?? '')
      .then((res) => {
        if (active) {
          setCert(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setCert(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [code]);

  const formattedDate = cert
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen bg-[#09080C] p-2 sm:p-4">
      <div className="mx-auto max-w-[1200px] rounded-[24px] border border-[#22202B] bg-[#111015] p-2 sm:p-3">
        {/* Top Bar (Hidden on print) */}
        <header className="no-print flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-[#F8F7FA]">
          <Link to="/" className="inline-flex items-center">
            <LogoMark variant="dark" showWordmark size="sm" />
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/hub"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#22202B] bg-[#191720] px-3.5 py-1.5 text-xs font-medium text-[#F8F7FA] hover:border-[#322F3D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Course Hub
            </Link>
            {cert && (
              <Button variant="primary" size="sm" pill onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Print Diploma
              </Button>
            )}
          </div>
        </header>

        {/* Inner Silk White Viewport */}
        <main className="rounded-[20px] border border-[#E6E2EA] bg-[#FAF9FB] p-5 text-[#14101A] sm:p-8">
          {loading ? (
            <div className="space-y-4 py-6">
              <Skeleton className="h-8 w-56 rounded-full" />
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
          ) : !cert ? (
            <div className="mx-auto max-w-md space-y-4 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h1 className="font-display text-2xl font-bold">Certificate Not Found</h1>
              <p className="text-sm text-[#5D5768]">
                No verified CodeWithK credential matched code{' '}
                <code className="rounded bg-[#F3F1F5] px-1.5 py-0.5 font-mono text-xs text-[#14101A]">
                  {code}
                </code>
                .
              </p>
              <div className="pt-2">
                <Link
                  to="/verify/CWK-SCIPY-8492A1"
                  className="inline-flex items-center rounded-full bg-[#14101A] px-4 py-2 text-xs font-semibold text-[#F8F7FA]"
                >
                  View Sample Credential
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Verification Metadata Header (No Print) */}
              <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E2EA] pb-5">
                <div className="space-y-1.5">
                  <StatPill type="live" label="Verified Credential" />
                  <h1 className="font-display text-2xl font-bold">
                    Official Track Completion Record
                  </h1>
                </div>
                <div className="rounded-xl border border-[#E6E2EA] bg-white px-4 py-2.5 text-right">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#8A8496]">
                    Verification ID
                  </div>
                  <div className="font-mono text-sm font-bold text-[#14101A]">
                    {cert.verificationCode}
                  </div>
                </div>
              </div>

              {/* Print-Grade White Paper Diploma (Image 1 Layout Inspiration — 100% CodeWithK) */}
              <article className="relative overflow-hidden rounded-2xl border border-[#CFC9D6] bg-white shadow-sm">
                {/* Subtle Geometric Guilloche Watermark */}
                <svg
                  viewBox="0 0 320 320"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 -right-8 h-80 w-80 text-[#14101A] opacity-[0.055]"
                >
                  {Array.from({ length: 12 }).map((_, idx) => (
                    <circle
                      key={idx}
                      cx="160"
                      cy="160"
                      r={32 + idx * 10}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray={idx % 2 === 0 ? '4 3' : undefined}
                    />
                  ))}
                  {Array.from({ length: 18 }).map((_, idx) => (
                    <ellipse
                      key={`e-${idx}`}
                      cx="160"
                      cy="160"
                      rx="140"
                      ry="44"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.9"
                      transform={`rotate(${idx * 10} 160 160)`}
                    />
                  ))}
                </svg>

                <div className="grid md:grid-cols-12">
                  {/* Left Sakura-Mist Curriculum Ribbon Column */}
                  <div className="flex flex-col border-b border-[#E6E2EA] bg-[#FDEBF3] md:col-span-4 md:border-b-0 md:border-r lg:col-span-3">
                    <div className="flex flex-col items-center px-5 pt-7 pb-5">
                      <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#14101A] bg-white p-2 text-center">
                        <LogoMark variant="light" size="sm" />
                        <span className="mt-1 font-mono text-[8px] font-bold uppercase tracking-widest text-[#14101A]">
                          Mastery Seal
                        </span>
                      </div>
                    </div>

                    <div className="bg-[#14101A] px-4 py-2.5 text-center font-display text-xs font-bold uppercase tracking-wider text-[#F8F7FA]">
                      10 Core Modules
                    </div>

                    <ul className="space-y-1.5 px-5 py-5 text-[11px] font-semibold leading-snug text-[#14101A]">
                      {SCIPY_CHAPTERS.map((ch) => (
                        <li key={ch.id} className="flex items-start gap-2">
                          <span className="font-mono text-[10px] text-[#C7467B]">
                            {String(ch.order).padStart(2, '0')}
                          </span>
                          <span>{ch.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Main Diploma Paper Body */}
                  <div className="relative flex flex-col justify-between p-7 sm:p-10 md:col-span-8 lg:col-span-9">
                    <div className="space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <LogoMark variant="light" showWordmark size="md" />
                        <span className="font-mono text-xs uppercase tracking-wider text-[#5D5768]">
                          Issued {formattedDate}
                        </span>
                      </div>

                      <div className="space-y-2 pt-2">
                        <h2 className="font-display text-3xl font-bold tracking-tight text-[#14101A] sm:text-4xl">
                          {cert.recipientName}
                        </h2>
                        <p className="text-sm text-[#5D5768]">
                          has successfully completed the interactive, exam-verified mastery track
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="font-display text-2xl font-bold text-[#14101A] sm:text-3xl">
                          SciPy — Scientific Python Lab
                        </div>
                        <p className="max-w-2xl text-[13px] leading-relaxed text-[#5D5768]">
                          Earners of the CodeWithK SciPy Certificate have completed 17 syllabus
                          modules covering physical constants, BFGS optimization, CSR sparse
                          matrices, Dijkstra graph algorithms, KDTree spatial geometry, cubic
                          interpolation, and statistical significance testing inside a live Python
                          runtime.
                        </p>
                      </div>
                    </div>

                    <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-[#E6E2EA] pt-6">
                      <div>
                        <div className="font-display text-lg italic text-[#14101A]">
                          CodeWithK Academic Board
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-[#5D5768]">
                          Curriculum &amp; Verification Registry • CodeWithK Studio
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <div className="text-[11px] font-semibold text-[#14101A]">
                          Verify this certificate at:
                        </div>
                        <div className="font-mono text-[11px] text-[#C7467B]">
                          codewithk.dev/verify/{cert.verificationCode}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Unlocked Medals Context Row (No Print) */}
              <section className="no-print space-y-3">
                <h2 className="font-display text-base font-bold text-[#14101A]">
                  Verified Track Medals
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ACHIEVEMENT_BADGES.map((badgeId) => (
                    <AchievementMedal
                      key={badgeId}
                      id={badgeId}
                      unlocked={badgeId === 'first-script' || badgeId === 'boss-slayer'}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
