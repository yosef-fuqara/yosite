/**
 * Small round flags for the language menu. Inline SVG because flag emoji do not
 * render on Windows (they show as plain letters). Drawn on a 36×36 square and
 * cropped to a circle by the wrapper (.yo-flag).
 */
const FLAGS = {
  // English: United States
  en: (
    <>
      <rect width="36" height="36" fill="#ffffff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 36) / 13} width="36" height={36 / 13} fill="#b22234" />
      ))}
      <rect width="18" height={(7 * 36) / 13} fill="#3c3b6e" />
      {[4, 9, 14].flatMap((cx) =>
        [4.5, 9.7, 14.9].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.05" fill="#ffffff" />),
      )}
    </>
  ),
  // Hebrew: Israel
  he: (
    <>
      <rect width="36" height="36" fill="#ffffff" />
      <rect y="5.5" width="36" height="4.2" fill="#0038b8" />
      <rect y="26.3" width="36" height="4.2" fill="#0038b8" />
      <g fill="none" stroke="#0038b8" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M18 11.6 23.5 21.1H12.5Z" />
        <path d="M18 24.4 12.5 14.9H23.5Z" />
      </g>
    </>
  ),
  // Arabic: Saudi Arabia (script and sword, simplified for small sizes)
  ar: (
    <>
      <rect width="36" height="36" fill="#006c35" />
      <path
        d="M8.5 15.2c1.2-2.6 2.6-2.6 3.6 0s2.4 2.6 3.6 0 2.4-2.6 3.6 0 2.4 2.6 3.6 0 2.4-2.6 3.6 0"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M9 22.4h17.6l1.9-1.1" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M11.4 20.8v3.2" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  // Russian: Russia
  ru: (
    <>
      <rect width="36" height="12" fill="#ffffff" />
      <rect y="12" width="36" height="12" fill="#0039a6" />
      <rect y="24" width="36" height="12" fill="#d52b1e" />
    </>
  ),
};

export default function LanguageFlag({ code, className = "" }) {
  const flag = FLAGS[code];
  if (!flag) return null;
  return (
    <span className={`yo-flag ${className}`.trim()} aria-hidden="true">
      <svg viewBox="0 0 36 36" focusable="false">
        {flag}
      </svg>
    </span>
  );
}
