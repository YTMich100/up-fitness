import React, { useState } from 'react';
import { DotMatrixLogo } from '../components/DotMatrixLogo.jsx';
import { DottedIcon } from '../components/DottedIcon.jsx';
import { LandingPreview } from '../components/LandingPreview.jsx';
import { IosInstallSheet } from '../components/IosInstallSheet.jsx';

const REPO_URL = 'https://github.com/YTMich100/up-fitness';

const FEATURES = [
  {
    id: 'logging',
    icon: 'lightning',
    tint: 'bg-cyan-500/12 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300',
    title: 'Fast Logging',
    description:
      'Log sets with a tap, build your own splits, and track weights (kg/lbs) or cardio and bodyweight (min, km, m, lvl, reps).',
  },
  {
    id: 'progress',
    icon: 'trophy',
    tint: 'bg-rose-500/12 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400',
    title: 'Simple Progress',
    description:
      'See lift trends, PR changes, and monthly session history without noisy dashboards.',
  },
  {
    id: 'offline',
    icon: 'crosshair',
    tint: 'bg-amber-500/14 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300',
    title: 'Private & Offline',
    description:
      'Open source with no sign-ups or servers. Your workouts stay on your device, with exportable .json backup files when you switch phones.',
  },
  {
    id: 'gym',
    icon: 'fire',
    tint: 'bg-sky-500/12 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300',
    title: 'Made for the Gym',
    description:
      'Dark mode, vibration feedback, and a screen wake lock so your phone stays awake during active workouts.',
  },
];

function GitHubGlyph({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function DownloadGlyph({ className = 'w-4.5 h-4.5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5 4.5-4.5" />
      <path d="M5 19h14" />
    </svg>
  );
}

function CtaGroup({ pwaInstall, onOpenApp, onOpenIosSheet, compact = false }) {
  const { isInstalled, canInstall, isIos, promptInstall } = pwaInstall;
  const showInstall = !isInstalled && (canInstall || isIos);

  const handlePrimaryClick = () => {
    if (showInstall) {
      if (canInstall) {
        promptInstall();
      } else {
        onOpenIosSheet();
      }
      return;
    }
    onOpenApp();
  };

  return (
    <div
      className={[
        'flex flex-col gap-2',
        compact ? 'items-center sm:items-end' : 'items-center md:items-start',
      ].join(' ')}
    >
      <button
        type="button"
        onClick={handlePrimaryClick}
        className={[
          'cyan-cta rounded-full text-[15px] font-bold tracking-tight flex items-center justify-center gap-2 transition active:scale-[0.98] touch-manipulation',
          compact
            ? 'min-h-[46px] px-6 w-full sm:w-auto'
            : 'min-h-[52px] px-7 w-full sm:w-auto sm:min-w-[210px]',
        ].join(' ')}
      >
        {showInstall && <DownloadGlyph className="w-4.5 h-4.5" />}
        <span>{showInstall ? 'Install UP!' : 'Open UP!'}</span>
      </button>

      {showInstall ? (
        <button
          type="button"
          onClick={onOpenApp}
          className="min-h-[36px] px-3 rounded-full text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-400 transition active:scale-[0.97] touch-manipulation"
        >
          Open in Browser &rarr;
        </button>
      ) : !isInstalled ? (
        <p
          className={[
            'text-[12px] text-slate-500 dark:text-slate-400 leading-snug max-w-[300px]',
            compact ? 'text-center sm:text-right' : 'text-center md:text-left',
          ].join(' ')}
        >
          Tip: use your browser menu to Add to Home Screen for full-screen mode.
        </p>
      ) : null}
    </div>
  );
}

export function LandingView({ pwaInstall, onOpenApp, onOpenPrivacy }) {
  const [iosSheetOpen, setIosSheetOpen] = useState(false);

  return (
    <div
      className="relative z-10 w-full max-w-[460px] md:max-w-[740px] mx-auto px-4 pb-16 space-y-10 md:space-y-14"
      style={{ paddingTop: 'max(16px, var(--safe-top))' }}
    >
      {/* Glassy Top Bar */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <DotMatrixLogo className="w-11 h-11" />
          <span className="font-extrabold text-[30px] leading-none tracking-[-0.06em] text-slate-900 dark:text-white select-none">
            UP<span className="text-cyan-500">!</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View source on GitHub"
            className="glass-chrome min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-cyan-700 dark:hover:text-cyan-300 transition active:scale-[0.96] touch-manipulation"
          >
            <GitHubGlyph className="w-5 h-5" />
          </a>
          <button
            type="button"
            onClick={onOpenApp}
            className="glass-chrome min-h-[42px] px-4 rounded-full text-[13px] font-bold tracking-tight text-slate-800 dark:text-slate-100 hover:text-cyan-700 dark:hover:text-cyan-300 transition active:scale-[0.96] touch-manipulation"
          >
            Open App
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="grid grid-cols-1 md:grid-cols-[1.08fr_0.92fr] md:items-center gap-8 md:gap-10">
        <div className="space-y-5 text-center md:text-left">
          <div className="space-y-3">
            <h1 className="text-[32px] sm:text-[38px] font-extrabold leading-[1.08] tracking-[-0.035em] text-slate-900 dark:text-white">
              A lightweight alternative to your fitness tracking
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-[42ch] mx-auto md:mx-0">
              A free, open-source, offline gym tracker with no accounts, no ads, and no clutter.
            </p>
          </div>

          <CtaGroup
            pwaInstall={pwaInstall}
            onOpenApp={onOpenApp}
            onOpenIosSheet={() => setIosSheetOpen(true)}
          />
        </div>

        <LandingPreview />
      </section>

      {/* Compact 4-Card Feature Grid */}
      <section aria-label="Features" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FEATURES.map((feature) => (
          <article key={feature.id} className="glass-card rounded-3xl p-5 space-y-2.5">
            <div className="flex items-center gap-3">
              <span
                className={[
                  'w-10 h-10 rounded-2xl flex items-center justify-center shrink-0',
                  feature.tint,
                ].join(' ')}
              >
                <DottedIcon name={feature.icon} className="w-5 h-5" />
              </span>
              <h2 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
                {feature.title}
              </h2>
            </div>
            <p className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              {feature.description}
            </p>
          </article>
        ))}
      </section>

      {/* Minimal Footer */}
      <footer className="space-y-5">
        <hr className="divider-dotted" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <p className="font-extrabold text-[18px] tracking-[-0.05em] text-slate-900 dark:text-white">
              UP<span className="text-cyan-500">!</span>
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Free &middot; Open source &middot; Offline &middot; Local storage only
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-2 pt-0.5 text-xs font-semibold">
              <a
                href="/privacy"
                onClick={(e) => {
                  if (!onOpenPrivacy) return;
                  e.preventDefault();
                  onOpenPrivacy();
                }}
                className="text-cyan-700 dark:text-cyan-400 hover:underline touch-manipulation"
              >
                Privacy Policy
              </a>
              <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                &middot;
              </span>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-700 dark:text-cyan-400 hover:underline touch-manipulation"
              >
                GitHub
              </a>
            </div>
          </div>

          <CtaGroup
            pwaInstall={pwaInstall}
            onOpenApp={onOpenApp}
            onOpenIosSheet={() => setIosSheetOpen(true)}
            compact
          />
        </div>
      </footer>

      <IosInstallSheet
        open={iosSheetOpen}
        onClose={() => setIosSheetOpen(false)}
        onOpenApp={onOpenApp}
      />
    </div>
  );
}
