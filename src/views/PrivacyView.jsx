import React from 'react';
import { DotMatrixLogo } from '../components/DotMatrixLogo.jsx';

const REPO_URL = 'https://github.com/YTMich100/up-fitness';

const SECTIONS = [
  {
    id: 'summary',
    title: 'Summary',
    paragraphs: [
      'UP! is a free, MIT-licensed open-source fitness tracker built to work offline. There are no user accounts, no tracking cookies, no analytics SDKs, no advertisements, and no sale or sharing of personal data.',
    ],
  },
  {
    id: 'local-storage',
    title: 'Data stored locally on your device',
    paragraphs: [
      'All workout information is stored solely in your browser on your own device using localStorage (under the app keys for sessions, splits, exercises, active workout checklist, and preferences). This can include your logged sessions, custom splits, lift names, weight or cardio entries, optional display name, and settings such as language, theme, and units.',
      'This storage is strictly necessary for the app to function offline and remember your workouts between visits (the functional storage exemption under EU ePrivacy rules). It is never uploaded to a UP! server and only leaves your device if you manually export a .json backup file in Settings.',
    ],
  },
  {
    id: 'external-requests',
    title: 'Hosting and external requests',
    paragraphs: [
      'UP! itself does not run a backend database. However, loading the web app in a browser involves two standard third-party infrastructure providers under legitimate interest (GDPR Art. 6(1)(f)):',
    ],
    bullets: [
      'Vercel Inc. (hosting and CDN): delivers the static app files and processes standard HTTP request metadata (IP address, timestamp, requested path, and browser user-agent) in server logs for reliability and security.',
      'Google Fonts (Google LLC): your browser may send your IP address and user-agent to fonts.googleapis.com and fonts.gstatic.com when fetching font files. Once loaded, the service worker caches them locally for offline use.',
    ],
  },
  {
    id: 'no-tracking',
    title: 'No cookies, analytics, or data sales',
    paragraphs: [
      'UP! does not set advertising or analytics cookies, does not run third-party telemetry or crash trackers, does not perform automated profiling, and does not sell or share personal information as defined by the CCPA/CPRA.',
    ],
  },
  {
    id: 'rights',
    title: 'Your privacy rights (GDPR and CCPA)',
    paragraphs: [
      'Because your workout records stay exclusively on your device, you control them directly without needing to submit a support request:',
    ],
    bullets: [
      'Access and portability (GDPR Arts. 15 and 20): open Settings and tap Export Backup File to download a readable .json backup of all stored workout data.',
      'Rectification (GDPR Art. 16): edit any session, split, lift, entry, or display name directly inside the app.',
      'Erasure (GDPR Art. 17 / CCPA deletion): open Settings and tap Reset All Data to 0, or clear site data for this domain in your browser settings.',
      'Right to complain (GDPR Art. 77): you may lodge a complaint with your local data protection authority (for example, Datatilsynet in Denmark or your national EU supervisory authority).',
    ],
  },
  {
    id: 'open-source',
    title: 'Open source and children',
    paragraphs: [
      'UP! is released under the MIT License so its storage and network behavior can be inspected directly in the source code.',
      'The app is not directed at children under 13 (or under 16 in the EU where parental consent is required) and does not knowingly collect personal information from children.',
    ],
  },
];

export function PrivacyView({ onBack, onOpenApp }) {
  return (
    <div
      className="relative z-10 w-full max-w-[460px] md:max-w-[740px] mx-auto px-4 pb-16 space-y-6"
      style={{ paddingTop: 'max(16px, var(--safe-top))' }}
    >
      {/* Glassy Top Bar */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          <DotMatrixLogo className="w-11 h-11" />
          <span className="font-extrabold text-[30px] leading-none tracking-[-0.06em] text-slate-900 dark:text-white select-none">
            UP<span className="text-cyan-500">!</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="glass-chrome min-h-[40px] px-3.5 rounded-full text-[13px] font-semibold tracking-tight text-slate-700 dark:text-slate-200 hover:text-cyan-700 dark:hover:text-cyan-300 transition active:scale-[0.96] touch-manipulation"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onOpenApp}
            className="glass-chrome min-h-[40px] px-3.5 rounded-full text-[13px] font-bold tracking-tight text-slate-900 dark:text-white hover:text-cyan-700 dark:hover:text-cyan-300 transition active:scale-[0.96] touch-manipulation"
          >
            Open App
          </button>
        </div>
      </header>

      <div className="space-y-1.5 px-0.5">
        <h1 className="text-[30px] sm:text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Last updated: December 2026
        </p>
      </div>

      <div className="space-y-3">
        {SECTIONS.map((section) => (
          <section key={section.id} className="glass-card rounded-3xl p-5 space-y-2.5">
            <h2 className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
              {section.title}
            </h2>
            {section.paragraphs?.map((text, idx) => (
              <p
                key={idx}
                className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300"
              >
                {text}
              </p>
            ))}
            {section.bullets && (
              <ul className="space-y-1.5 pt-0.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                {section.bullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#0891B2] dark:bg-cyan-400 mt-2 shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="space-y-4 pt-2">
        <hr className="divider-dotted" />
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>Free &middot; Open source (MIT) &middot; Offline &middot; Local storage only</span>
          <div className="flex items-center gap-3">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cyan-700 dark:text-cyan-400 hover:underline touch-manipulation"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={onBack}
              className="font-semibold text-cyan-700 dark:text-cyan-400 hover:underline touch-manipulation"
            >
              Back
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
