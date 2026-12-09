import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, ShieldAlert } from 'lucide-react';
import WayglimBackground from '@/components/WayglimBackground';
import { AchievementMedal } from '@/components/ui/AchievementMedal';
import { LogoMark } from '@/components/ui/LogoMark';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatPill } from '@/components/ui/StatPill';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SCIPY_CHAPTERS } from '@/engine/trackRegistry';
import { dataRepo, type CertificateRecord } from '@/lib/dataRepo';
import { usePageMeta } from '@/lib/usePageMeta';
import { useAuthStore } from '@/store/useAuthStore';
import { useUiStore } from '@/store/useUiStore';

function downloadDiplomaPng(cert: CertificateRecord, formattedDate: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 1020;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#F7F1F5';
  ctx.fillRect(0, 0, 320, canvas.height);

  ctx.fillStyle = '#14101A';
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(256, 0);
  ctx.lineTo(256, 330);
  ctx.lineTo(160, 304);
  ctx.lineTo(64, 330);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#241E2E';
  ctx.fillRect(0, 236, 320, 44);
  ctx.fillStyle = '#F8F7FA';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${SCIPY_CHAPTERS.length} Modules • SciPy`, 160, 264);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(160, 128, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14101A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = '#D9677F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(160, 128, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#14101A';
  ctx.font = '700 34px "Fira Code", monospace';
  ctx.fillText('</ck>', 160, 140);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#14101A';
  ctx.font = '600 15px Inter, sans-serif';
  SCIPY_CHAPTERS.forEach((ch, idx) => {
    ctx.fillText(`${String(ch.order).padStart(2, '0')}. ${ch.title}`, 34, 396 + idx * 44);
  });

  ctx.strokeStyle = '#E6E2EA';
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 56, 132, 132);
  ctx.fillStyle = '#14101A';
  ctx.font = '700 28px "Fira Code", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('</ck>', 456, 118);
  ctx.font = '600 14px "Space Grotesk", sans-serif';
  ctx.fillText('CodeWithK', 456, 152);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#5D5768';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText(formattedDate, 390, 326);

  ctx.fillStyle = '#14101A';
  ctx.font = '700 46px "Space Grotesk", sans-serif';
  ctx.fillText(cert.recipientName, 390, 392);

  ctx.fillStyle = '#5D5768';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('has successfully completed the interactive, hands-on Track Certificate', 390, 442);

  ctx.fillStyle = '#14101A';
  ctx.font = '700 48px "Space Grotesk", sans-serif';
  ctx.fillText('SciPy — Scientific Python Lab', 390, 524);

  ctx.fillStyle = '#5D5768';
  ctx.font = '400 18px Inter, sans-serif';
  ctx.fillText(
    'Learners who earn the CodeWithK SciPy Track Certificate have completed ten',
    390,
    592,
  );
  ctx.fillText(
    'interactive lab modules, built intuition through live mathematical visualizers,',
    390,
    622,
  );
  ctx.fillText(
    'executed real Python and SciPy programs in-browser, and passed the capstone exam.',
    390,
    652,
  );

  ctx.fillStyle = '#14101A';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('CodeWithK Studio', 1100, 394);
  ctx.fillStyle = '#5D5768';
  ctx.font = '500 16px Inter, sans-serif';
  ctx.fillText('Curriculum & Lab Engineering', 1100, 424);
  if (cert.bossScorePct !== undefined) {
    ctx.fillStyle = '#B53D5E';
    ctx.font = '500 15px "Fira Code", monospace';
    ctx.fillText(`Boss Mastery: ${cert.bossScorePct}%`, 1100, 452);
  }

  ctx.fillStyle = '#5D5768';
  ctx.font = '400 14px Inter, sans-serif';
  ctx.fillText(
    'The interactive modules and assessments verified by this certificate confirm practical proficiency.',
    390,
    928,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#14101A';
  ctx.font = '600 14px Inter, sans-serif';
  ctx.fillText('Verify this certificate at:', 1370, 910);
  ctx.fillStyle = '#0284C7';
  ctx.font = '500 14px "Fira Code", monospace';
  ctx.fillText(`https://codewithk.dev/verify/${cert.verificationCode}`, 1370, 934);

  const link = document.createElement('a');
  link.download = `${cert.verificationCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const CertificateVerifyPage: React.FC = () => {
  const { code } = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const theme = useUiStore((s) => s.theme);
  const logoVariant = theme === 'dark' ? 'dark' : 'light';

  usePageMeta(
    code ? `Verify ${code} — CodeWithK` : 'Verify Certificate — CodeWithK',
    'Publicly verify CodeWithK issued diplomas and print credential documents.',
  );

  const [lookupInput, setLookupInput] = useState(code ?? '');
  const [loading, setLoading] = useState(Boolean(code));
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [showFullDiploma, setShowFullDiploma] = useState(false);

  useEffect(() => {
    setLookupInput(code ?? '');
    if (!code) {
      setCert(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    dataRepo
      .verifyCertificateByCode(code)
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

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  const issuedShort = cert
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const issuedLong = cert
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const handleCopyShareLink = async () => {
    if (!cert) return;
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/verify/${cert.verificationCode}`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="cwk-ambient-canvas flex min-h-screen w-full flex-col text-[var(--cwk-ink)] print:bg-white">
      {/* Top Bar (Hidden on print) */}
      <header className="no-print w-full px-5 py-4 sm:px-8">
        <div className="mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="inline-flex items-center">
              <LogoMark variant={logoVariant} size="md" />
            </Link>
            <span className="text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
              CodeWithK &nbsp;&bull;&nbsp; Credential Verification
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle className="h-9 w-9 rounded-full bg-[var(--cwk-surface)] shadow-2xs" />
            <Link
              to={isAuthenticated ? '/hub' : '/signup'}
              className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_8px_20px_-6px_rgba(217,103,127,0.45)] transition-all hover:brightness-95"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Start Learning Free'}
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Viewport Wayglim Stage */}
      <main
        id="main-content"
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="relative isolate mx-2.5 mb-3 flex flex-1 flex-col overflow-hidden rounded-[32px] border border-[var(--cwk-border)] text-[var(--cwk-ink)] sm:mx-5 sm:mb-5 print:m-0 print:overflow-visible print:rounded-none print:border-0 print:bg-white print:text-[#14101A]"
      >
        <WayglimBackground variant={theme} className="no-print" />
        <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-6 py-8 sm:px-10 print:max-w-none print:p-0">
          {loading ? (
            <div className="space-y-4 py-6">
              <Skeleton className="h-12 w-full rounded-[12px]" />
              <div className="grid gap-5 lg:grid-cols-12">
                <Skeleton className="h-80 rounded-[16px] lg:col-span-5" />
                <Skeleton className="h-80 rounded-[16px] lg:col-span-7" />
              </div>
            </div>
          ) : !code ? (
            <div className="cwk-refracted-glass mx-auto my-auto flex w-full max-w-lg flex-col gap-5 rounded-[28px] p-8 text-center sm:p-10">
              <div className="cwk-sense-orb mx-auto h-11 w-11 rounded-full" aria-hidden="true" />
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--cwk-ink)] sm:text-[28px]">
                Verify a CodeWithK Certificate
              </h1>
              <p className="text-sm leading-[22px] text-[var(--cwk-muted)]">
                Enter an issued credential ID (for example{' '}
                <code className="rounded-md border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-1.5 py-0.5 font-mono text-xs text-[var(--cwk-accent-ink)]">
                  CWK-SCIPY-XXXXXX
                </code>
                ) to verify authenticity.
              </p>
              <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cwk-subtle)]" />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="Enter verification code..."
                    aria-label="Certificate verification code"
                    className="w-full rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/90 py-2.5 pl-10 pr-4 font-mono text-sm text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-6 py-2.5 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-[0_10px_24px_-6px_rgba(217,103,127,0.45)] transition-all hover:brightness-95 active:scale-[0.99]"
                >
                  Verify Code
                </button>
              </form>
            </div>
          ) : !cert ? (
            <div className="cwk-refracted-glass mx-auto my-auto flex w-full max-w-lg flex-col gap-5 rounded-[28px] p-8 text-center sm:p-10">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--cwk-ink)]">
                Certificate Not Found
              </h1>
              <p className="text-sm text-[var(--cwk-muted)]">
                No verified CodeWithK credential matched code{' '}
                <code className="rounded-md border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/80 px-1.5 py-0.5 font-mono text-xs text-[var(--cwk-accent-ink)]">
                  {code}
                </code>
                .
              </p>
              <form onSubmit={handleLookup} className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Try another credential ID..."
                  aria-label="Certificate verification code"
                  className="flex-1 rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/90 px-4 py-2.5 font-mono text-sm text-[var(--cwk-ink)] placeholder:text-[var(--cwk-subtle)] transition-all focus:border-[var(--cwk-accent)] focus:bg-[var(--cwk-surface)] focus:ring-4 focus:ring-[var(--cwk-accent)]/12 focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-6 py-2.5 text-[13px] font-semibold text-[var(--cwk-on-accent)] shadow-[0_10px_24px_-6px_rgba(217,103,127,0.45)] transition-all hover:brightness-95 active:scale-[0.99]"
                >
                  Search
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Verified Banner Bar */}
              <div className="no-print cwk-refracted-glass flex flex-wrap items-center gap-3 rounded-[18px] px-5 py-3.5">
                <StatPill type="live" label="Verified" />
                <p className="text-sm leading-[22px] text-[var(--cwk-ink)]">
                  Certificate {cert.verificationCode} is authentic and issued by CodeWithK.
                </p>
              </div>

              {/* 2-Column Details + Compact Preview */}
              <div className="no-print flex flex-col items-start gap-5 lg:flex-row">
                {/* Left: Credential Details */}
                <section className="cwk-refracted-glass flex w-full shrink-0 flex-col gap-3 rounded-[24px] p-6 lg:w-[412px]">
                  <h1 className="font-display text-[18px] font-bold leading-6 text-[var(--cwk-ink)]">
                    Credential Details
                  </h1>

                  <dl className="divide-y divide-[var(--cwk-border)]">
                    {[
                      { label: 'Recipient', value: cert.recipientName },
                      { label: 'Track', value: 'Track #1: SciPy — Scientific Python Lab' },
                      ...(cert.bossScorePct !== undefined
                        ? [
                            {
                              label: 'Boss Quiz',
                              value:
                                cert.bossCorrect !== undefined && cert.bossTotal !== undefined
                                  ? `${cert.bossScorePct}% (${cert.bossCorrect} / ${cert.bossTotal} Correct)`
                                  : `${cert.bossScorePct}%`,
                            },
                          ]
                        : []),
                      { label: 'Issued', value: issuedLong },
                      { label: 'Code', value: cert.verificationCode },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center gap-3 py-2">
                        <dt className="w-[84px] shrink-0 text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 flex-1 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)]">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {cert.earnedBadges && cert.earnedBadges.length > 0 && (
                    <div className="pt-1">
                      <p className="mb-3 text-xs font-medium leading-4 text-[var(--cwk-muted)]">
                        Earned Medals
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        {cert.earnedBadges.map((badgeId) => (
                          <AchievementMedal key={badgeId} id={badgeId} unlocked />
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* Right: Compact Certificate Card + Actions */}
                <section className="cwk-refracted-glass flex w-full min-w-0 flex-1 flex-col gap-4 rounded-[24px] p-6">
                  <div className="flex flex-col overflow-hidden rounded-[14px] border border-[#E6E2EA] bg-white sm:flex-row">
                    <div className="flex w-full shrink-0 flex-col items-center justify-center gap-2 bg-[#F7F1F5] px-4 py-6 sm:min-h-[260px] sm:w-[136px]">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#14101A] bg-white">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M5 12.5l4.5 4.5L19 7.5"
                            stroke="#14101A"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <span className="font-mono text-xs leading-[18px] text-[#14101A]">
                        {SCIPY_CHAPTERS.length} Modules
                      </span>
                      <span className="text-xs font-medium leading-4 text-[#B53D5E]">
                        SciPy Track
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5 px-7 py-6">
                      <LogoMark variant="light" size="lg" />
                      <p className="text-xs font-medium leading-4 text-[#5D5768]">{issuedShort}</p>
                      <h2 className="font-display text-2xl font-bold leading-[30px] tracking-[-0.01em] text-[#14101A]">
                        {cert.recipientName}
                      </h2>
                      <p className="font-display text-[18px] font-bold leading-6 text-[#14101A]">
                        SciPy — Scientific Python Lab
                      </p>
                      <p className="font-mono text-xs leading-[18px] text-[#0284C7]">
                        {cert.verificationCode} &nbsp;&bull;&nbsp; Verified
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => downloadDiplomaPng(cert, issuedLong)}
                        className="cursor-pointer rounded-full bg-[var(--cwk-ink)] px-[18px] py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-bg)] transition-opacity hover:opacity-90"
                      >
                        Download PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-[0_8px_20px_-6px_rgba(217,103,127,0.45)] transition-all hover:brightness-95"
                      >
                        Print / Save PDF
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="cursor-pointer rounded-full border border-[var(--cwk-border)] bg-[var(--cwk-surface)]/90 px-[18px] py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-ink)] transition-colors hover:border-[var(--cwk-border-strong)]"
                      >
                        {copied ? 'Link Copied' : 'Copy Share Link'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowFullDiploma((prev) => !prev)}
                      className="cursor-pointer font-mono text-xs text-[var(--cwk-muted)] underline decoration-[var(--cwk-border-strong)] underline-offset-4 hover:text-[var(--cwk-ink)]"
                    >
                      {showFullDiploma ? 'Hide full diploma' : 'Preview full printable diploma'}
                    </button>
                  </div>
                </section>
              </div>

              {/* Full Print-Grade White Paper Diploma */}
              <article
                className={`${
                  showFullDiploma ? 'block' : 'hidden print:block'
                } relative overflow-hidden rounded-2xl border border-[#CFC9D6] bg-white print:rounded-none print:border-0`}
              >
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
                  <div className="flex flex-col border-b border-[#E6E2EA] bg-[#F7F1F5] md:col-span-4 md:border-b-0 md:border-r lg:col-span-3">
                    <div className="relative mx-auto flex w-40 flex-col items-center bg-[#14101A] pb-10 pt-6 [clip-path:polygon(0_0,100%_0,100%_100%,50%_88%,0_100%)]">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#14101A] bg-white p-2 ring-2 ring-[#D9677F]">
                        <LogoMark variant="light" size="sm" />
                      </div>
                    </div>

                    <div className="bg-[#241E2E] px-4 py-2 text-center font-display text-xs font-bold tracking-wider text-[#F8F7FA]">
                      {SCIPY_CHAPTERS.length} Modules &bull; SciPy
                    </div>

                    <ul className="space-y-2 px-5 py-6 text-[11px] font-semibold leading-snug text-[#14101A]">
                      {SCIPY_CHAPTERS.map((ch) => (
                        <li key={ch.id} className="flex items-start gap-2">
                          <span className="font-mono text-[10px] text-[#B53D5E]">
                            {String(ch.order).padStart(2, '0')}.
                          </span>
                          <span>{ch.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative flex flex-col justify-between p-8 sm:p-10 md:col-span-8 lg:col-span-9">
                    <div className="space-y-6">
                      <div className="inline-flex flex-col items-center rounded-lg border border-[#E6E2EA] bg-white px-5 py-4">
                        <LogoMark variant="light" size="md" />
                        <span className="mt-1.5 font-display text-xs font-bold text-[#14101A]">
                          CodeWithK
                        </span>
                      </div>

                      <div className="space-y-2 pt-2">
                        <p className="text-sm font-medium text-[#5D5768]">{issuedLong}</p>
                        <h2 className="font-display text-3xl font-bold tracking-tight text-[#14101A] sm:text-4xl">
                          {cert.recipientName}
                        </h2>
                        <p className="text-sm text-[#5D5768]">
                          has successfully completed the interactive, hands-on Track Certificate
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="font-display text-2xl font-bold text-[#14101A] sm:text-3xl">
                          SciPy — Scientific Python Lab
                        </div>
                        <p className="max-w-2xl text-[13px] leading-relaxed text-[#5D5768]">
                          Learners who earn the CodeWithK SciPy Track Certificate have completed
                          eleven interactive lab modules, built intuition through live mathematical
                          visualizers, and executed real Python and SciPy programs in-browser.
                        </p>
                      </div>
                    </div>

                    <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-[#E6E2EA] pt-6">
                      <div>
                        <div className="font-display text-lg font-bold text-[#14101A]">
                          CodeWithK Studio
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-[#5D5768]">
                          Curriculum &amp; Lab Engineering
                        </div>
                        {cert.bossScorePct !== undefined && (
                          <div className="mt-1 font-mono text-[11px] text-[#B53D5E]">
                            Boss Mastery: {cert.bossScorePct}%
                          </div>
                        )}
                      </div>

                      <div className="text-left sm:text-right">
                        <div className="text-[11px] font-semibold text-[#14101A]">
                          Verify this certificate at:
                        </div>
                        <div className="font-mono text-[11px] text-[#0284C7]">
                          https://codewithk.dev/verify/{cert.verificationCode}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
