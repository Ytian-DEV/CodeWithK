import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, ShieldAlert } from 'lucide-react';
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
  ctx.fillText('10 Modules • SciPy', 160, 264);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(160, 128, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#14101A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = '#F28CB4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(160, 128, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#14101A';
  ctx.font = '700 34px "JetBrains Mono", monospace';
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
  ctx.font = '700 28px "JetBrains Mono", monospace';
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
    ctx.fillStyle = '#C7467B';
    ctx.font = '500 15px "JetBrains Mono", monospace';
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
  ctx.font = '500 14px "JetBrains Mono", monospace';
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
              className="rounded-full bg-[var(--cwk-accent)] px-5 py-2 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Start Learning Free'}
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Viewport Rounded Off-White Stage */}
      <main
        id="main-content"
        style={{ boxShadow: 'var(--cwk-card-shadow)' }}
        className="mx-2.5 mb-3 flex flex-1 flex-col rounded-[28px] border border-[var(--cwk-border)] bg-[var(--cwk-surface-soft)] text-[var(--cwk-ink)] backdrop-blur-md sm:mx-4 sm:mb-4 print:m-0 print:rounded-none print:border-0 print:bg-white print:text-[#14101A]"
      >
        <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-6 py-8 sm:px-10 print:max-w-none print:p-0">
          {loading ? (
            <div className="space-y-4 py-6">
              <Skeleton className="h-12 w-full rounded-[12px]" />
              <div className="grid gap-5 lg:grid-cols-12">
                <Skeleton className="h-80 rounded-[16px] lg:col-span-5" />
                <Skeleton className="h-80 rounded-[16px] lg:col-span-7" />
              </div>
            </div>
          ) : !code ? (
            <div className="mx-auto my-auto flex w-full max-w-lg flex-col gap-5 rounded-[16px] border border-[#E6E2EA] bg-white p-8 text-center">
              <h1 className="font-display text-2xl font-bold text-[#14101A]">
                Verify a CodeWithK Certificate
              </h1>
              <p className="text-sm leading-[22px] text-[#5D5768]">
                Enter an issued credential ID (for example{' '}
                <code className="rounded bg-[#F3F1F5] px-1.5 py-0.5 font-mono text-xs text-[#14101A]">
                  CWK-SCIPY-XXXXXX
                </code>
                ) to verify authenticity.
              </p>
              <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8496]" />
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="Enter verification code..."
                    aria-label="Certificate verification code"
                    className="w-full rounded-[10px] border border-[#E6E2EA] bg-[#FAF9FB] py-2.5 pl-10 pr-3 font-mono text-sm text-[#14101A] placeholder:text-[#8A8496] focus:border-[#14101A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="cursor-pointer rounded-[10px] bg-[#14101A] px-5 py-2.5 text-[13px] font-semibold text-[#F8F7FA] transition-colors hover:bg-[#221D2B]"
                >
                  Verify Code
                </button>
              </form>
            </div>
          ) : !cert ? (
            <div className="mx-auto my-auto flex w-full max-w-lg flex-col gap-5 rounded-[16px] border border-[#E6E2EA] bg-white p-8 text-center">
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
              <form onSubmit={handleLookup} className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="Try another credential ID..."
                  aria-label="Certificate verification code"
                  className="flex-1 rounded-[10px] border border-[#E6E2EA] bg-[#FAF9FB] px-3.5 py-2 font-mono text-sm text-[#14101A] focus:border-[#14101A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-[10px] bg-[#14101A] px-5 py-2 text-[13px] font-semibold text-[#F8F7FA] hover:bg-[#221D2B]"
                >
                  Search
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Verified Banner Bar */}
              <div className="no-print flex flex-wrap items-center gap-3 rounded-[12px] border border-[#E6E2EA] bg-white px-4 py-3">
                <StatPill type="live" label="Verified" />
                <p className="text-sm leading-[22px] text-[#14101A]">
                  Certificate {cert.verificationCode} is authentic and issued by CodeWithK.
                </p>
              </div>

              {/* 2-Column Details + Compact Preview */}
              <div className="no-print flex flex-col items-start gap-5 lg:flex-row">
                {/* Left: Credential Details */}
                <section className="flex w-full shrink-0 flex-col gap-3 rounded-[16px] border border-[#E6E2EA] bg-white p-6 lg:w-[412px]">
                  <h1 className="font-display text-[18px] font-bold leading-6 text-[#14101A]">
                    Credential Details
                  </h1>

                  <dl className="divide-y divide-[#E6E2EA]">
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
                        <dt className="w-[84px] shrink-0 text-xs font-medium leading-4 text-[#8A8496]">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 flex-1 text-[13px] font-semibold leading-[18px] text-[#14101A]">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {cert.earnedBadges && cert.earnedBadges.length > 0 && (
                    <div className="pt-1">
                      <p className="mb-3 text-xs font-medium leading-4 text-[#8A8496]">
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
                <section className="flex w-full min-w-0 flex-1 flex-col gap-4 rounded-[16px] border border-[#E6E2EA] bg-white p-6">
                  <div className="flex flex-col overflow-hidden rounded-[10px] border border-[#E6E2EA] bg-white sm:flex-row">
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
                        10 Modules
                      </span>
                      <span className="text-xs font-medium leading-4 text-[#C7467B]">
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
                        className="cursor-pointer rounded-full bg-[#14101A] px-[18px] py-2.5 text-[13px] font-semibold leading-[18px] text-[#F8F7FA] transition-colors hover:bg-[#221D2B]"
                      >
                        Download PNG
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="cursor-pointer rounded-full bg-[var(--cwk-accent)] px-4 py-2.5 text-[13px] font-semibold leading-[18px] text-[var(--cwk-on-accent)] shadow-sm transition-all hover:brightness-95"
                      >
                        Print / Save PDF
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="cursor-pointer rounded-full border border-[#E6E2EA] bg-[#FAF9FB] px-[18px] py-2.5 text-[13px] font-semibold leading-[18px] text-[#14101A] transition-colors hover:border-[#CFC9D6]"
                      >
                        {copied ? 'Link Copied' : 'Copy Share Link'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowFullDiploma((prev) => !prev)}
                      className="cursor-pointer font-mono text-xs text-[#5D5768] underline decoration-[#CFC9D6] underline-offset-4 hover:text-[#14101A]"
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
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#14101A] bg-white p-2 ring-2 ring-[#F28CB4]">
                        <LogoMark variant="light" size="sm" />
                      </div>
                    </div>

                    <div className="bg-[#241E2E] px-4 py-2 text-center font-display text-xs font-bold tracking-wider text-[#F8F7FA]">
                      10 Modules &bull; SciPy
                    </div>

                    <ul className="space-y-2 px-5 py-6 text-[11px] font-semibold leading-snug text-[#14101A]">
                      {SCIPY_CHAPTERS.map((ch) => (
                        <li key={ch.id} className="flex items-start gap-2">
                          <span className="font-mono text-[10px] text-[#C7467B]">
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
                          Learners who earn the CodeWithK SciPy Track Certificate have completed ten
                          interactive lab modules, built intuition through live mathematical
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
                          <div className="mt-1 font-mono text-[11px] text-[#C7467B]">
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
