import { useId } from 'react'

// Brand marks bundled as inline SVG so they render under the strict CSP
// (no external images) and follow the theme through currentColor.

export function MagnitudeLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 128 / 134)} viewBox="354 234 134 128" fill="currentColor" role="img" aria-label="Magnitude">
      <path d="m434.63 302.73c-.5-.47-1.28-.49-1.8-.03-2.94 2.61-7.29 4.14-11.89 4.14s-8.94-1.53-11.89-4.14c-.52-.46-1.29-.44-1.8.03l-2.5 2.33c-.58.55-.56 1.46.03 2 4.08 3.74 9.88 5.87 16.15 5.87s12.07-2.12 16.15-5.87c.59-.54.61-1.46.03-2z" />
      <path d="M480.86 252.62c-.26-5.79-4.82-10.55-10.61-11.06-15.89-1.4-32.48-2.1-49.31-2.1s-33.42.71-49.31 2.1c-5.79.51-10.35 5.26-10.61 11.06-.5 11.2-.75 22.65-.75 34.02s.25 22.81.75 34.02c.26 5.79 4.82 10.55 10.61 11.06 12.17 1.07 24.75 1.73 37.53 1.98v7.35c0 3.45-2.8 6.25-6.25 6.25h-1.49c-.74 0-1.35.6-1.35 1.35v5.84c0 .74.6 1.35 1.35 1.35h39.03c.74 0 1.35-.6 1.35-1.35v-5.84c0-.74-.6-1.35-1.35-1.35h-1.49c-3.45 0-6.25-2.8-6.25-6.25v-7.35c12.78-.25 25.36-.91 37.53-1.98 5.79-.51 10.35-5.26 10.61-11.06.5-11.2.75-22.65.75-34.02.01-11.37-.24-22.82-.74-34.02zm-8.52 67.67c-.07 1.53-1.26 2.78-2.78 2.91-15.66 1.38-32.01 2.07-48.61 2.07s-32.95-.7-48.61-2.07c-1.53-.13-2.72-1.38-2.78-2.91-.49-11.08-.74-22.41-.74-33.66s.25-22.57.74-33.66c.07-1.53 1.26-2.78 2.78-2.91 10.56-.93 21.44-1.54 32.49-1.85 1.94-.05 3.83.7 5.2 2.08l7.65 7.65c1.8 1.8 4.71 1.8 6.51 0l7.65-7.65c1.38-1.38 3.26-2.13 5.2-2.08 11.05.3 21.94.92 32.49 1.85 1.53.13 2.72 1.38 2.78 2.91.49 11.08.74 22.41.74 33.66.03 11.25-.22 22.58-.71 33.66z" />
      <path d="M456.21 273.69h-18.59c-1.33 0-2.24 1.35-1.73 2.58l1.63 3.98-11.97 4.91c-.51.21-.75.79-.54 1.3l1.16 2.82c.21.51.79.75 1.3.54l11.97-4.91 1.69 4.12c.51 1.24 2.11 1.56 3.06.61l13.18-13.18c1.02-1.01.29-2.77-1.16-2.77zM414.56 273.69h-18.59c-1.33 0-2.24 1.35-1.73 2.58l1.63 3.98-11.97 4.91c-.51.21-.75.79-.54 1.3l1.16 2.82c.21.51.79.75 1.3.54l11.97-4.91 1.69 4.12c.51 1.24 2.11 1.56 3.06.61l13.18-13.18c1.02-1.01.29-2.77-1.16-2.77z" />
    </svg>
  )
}

export function StrataLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Strata">
      <rect x="11" y="9" width="26" height="7" rx="3.5" fill="currentColor" />
      <rect x="5" y="20.5" width="38" height="7" rx="3.5" fill="#10b981" />
      <rect x="11" y="32" width="26" height="7" rx="3.5" fill="currentColor" />
    </svg>
  )
}

export function OpenClawLogo({ size = 24 }: { size?: number }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="OpenClaw">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff4d4d" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <path d="M60 10 C30 10 15 35 15 55 C15 75 30 95 45 100 L45 110 L55 110 L55 100 C55 100 60 102 65 100 L65 110 L75 110 L75 100 C90 95 105 75 105 55 C105 35 90 10 60 10Z" fill={`url(#${id})`} />
      <path d="M20 45 C5 40 0 50 5 60 C10 70 20 65 25 55 C28 48 25 45 20 45Z" fill={`url(#${id})`} />
      <path d="M100 45 C115 40 120 50 115 60 C110 70 100 65 95 55 C92 48 95 45 100 45Z" fill={`url(#${id})`} />
      <path d="M45 15 Q35 5 30 8" stroke="#ff4d4d" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M75 15 Q85 5 90 8" stroke="#ff4d4d" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx="45" cy="35" r="6" fill="#050810" />
      <circle cx="75" cy="35" r="6" fill="#050810" />
      <circle cx="46" cy="34" r="2.5" fill="#00e5cc" />
      <circle cx="76" cy="34" r="2.5" fill="#00e5cc" />
    </svg>
  )
}
