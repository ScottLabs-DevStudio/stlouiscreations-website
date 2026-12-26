/** Option A hero art: gift box, tumbler, award, and bottle under a St. Louis arch. */
export default function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 600 520"
      width="100%"
      height="100%"
      aria-hidden="true"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="hero-option-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EFF6FF" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      <rect x="20" y="20" width="560" height="480" rx="32" fill="url(#hero-option-a)" stroke="#E2E8F0" />
      <circle cx="470" cy="110" r="70" fill="rgba(245,158,11,0.16)" />
      <circle cx="120" cy="420" r="60" fill="rgba(37,99,235,0.10)" />
      <path
        d="M150 470V250a150 150 0 0 1 300 0v220"
        fill="none"
        stroke="#2563EB"
        strokeOpacity="0.14"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <ellipse cx="300" cy="452" rx="210" ry="16" fill="rgba(15,23,42,0.07)" />
      <g transform="translate(92 290) scale(1.25)">
        <rect x="0" y="34" width="130" height="96" rx="8" fill="#F59E0B" />
        <rect x="-6" y="20" width="142" height="24" rx="6" fill="#D97706" />
        <rect x="56" y="20" width="18" height="110" fill="#2563EB" />
        <path d="M65 20c-8-18-30-18-26-4 3 8 18 6 26 4Zm0 0c8-18 30-18 26-4-3 8-18 6-26 4Z" fill="#2563EB" />
        <rect x="12" y="62" width="34" height="26" rx="4" fill="rgba(255,255,255,0.9)" />
        <text x="29" y="79" textAnchor="middle" fontSize="8" fontWeight="700" fill="#92400E" fontFamily="sans-serif">
          LOGO
        </text>
      </g>
      <g transform="translate(262 196) scale(1.35)">
        <rect x="0" y="14" width="78" height="14" rx="5" fill="#0F172A" />
        <rect x="8" y="0" width="62" height="18" rx="6" fill="#0F172A" />
        <path d="M6 28h66l-6 150a10 10 0 0 1-10 9H22a10 10 0 0 1-10-9Z" fill="#2563EB" />
        <path d="M14 34h10l-4 146h-4a6 6 0 0 1-6-6Z" fill="rgba(255,255,255,0.22)" />
        <rect x="6" y="70" width="66" height="3" fill="rgba(255,255,255,0.35)" />
        <circle cx="39" cy="112" r="20" fill="rgba(255,255,255,0.92)" />
        <text x="39" y="116" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#2563EB" fontFamily="sans-serif">
          YOUR LOGO
        </text>
      </g>
      <g transform="translate(392 262) scale(1.05)">
        <path d="M14 0h92l14 22v118a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V22Z" fill="#0F172A" />
        <path d="M14 0h92l14 22H0Z" fill="rgba(255,255,255,0.08)" />
        <rect x="14" y="34" width="92" height="96" rx="5" fill="#F59E0B" />
        <rect x="20" y="40" width="80" height="84" rx="3" fill="none" stroke="rgba(120,53,15,0.45)" strokeWidth="1.5" />
        <text x="60" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#78350F" fontFamily="sans-serif" letterSpacing="1">
          AWARD
        </text>
        <rect x="32" y="82" width="56" height="4" rx="2" fill="rgba(120,53,15,0.55)" />
        <rect x="38" y="94" width="44" height="4" rx="2" fill="rgba(120,53,15,0.4)" />
        <rect x="34" y="106" width="52" height="4" rx="2" fill="rgba(120,53,15,0.4)" />
      </g>
      <g transform="translate(196 300) scale(0.8)">
        <rect x="16" y="0" width="22" height="16" rx="4" fill="#0F172A" />
        <path d="M12 16h30c0 10 8 14 8 26v110a10 10 0 0 1-10 10H14a10 10 0 0 1-10-10V42c0-12 8-16 8-26Z" fill="#10B981" />
        <rect x="10" y="44" width="7" height="100" rx="3" fill="rgba(255,255,255,0.25)" />
        <rect x="8" y="80" width="38" height="34" rx="6" fill="rgba(255,255,255,0.92)" />
        <text x="27" y="101" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857" fontFamily="sans-serif">
          TEAM
        </text>
      </g>
      <g transform="translate(56 70)">
        <rect width="196" height="54" rx="14" fill="#FFFFFF" stroke="#E2E8F0" />
        <circle cx="28" cy="27" r="14" fill="#ECFDF5" />
        <path d="m22 27 4 4 8-8" fill="none" stroke="#047857" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="52" y="24" fontSize="13" fontWeight="700" fill="#0F172A" fontFamily="Inter, sans-serif">
          Logo proof approved
        </text>
        <text x="52" y="41" fontSize="11.5" fill="#475569" fontFamily="Inter, sans-serif">
          Before production starts
        </text>
      </g>
      <g transform="translate(372 62)">
        <rect width="176" height="54" rx="14" fill="#FFFFFF" stroke="#E2E8F0" />
        <circle cx="28" cy="27" r="14" fill="#FEF3C7" />
        <path d="M21 24h14M21 30h14M24 18v18M32 18v18" fill="none" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        <text x="52" y="24" fontSize="13" fontWeight="700" fill="#0F172A" fontFamily="Inter, sans-serif">
          Bulk orders
        </text>
        <text x="52" y="41" fontSize="11.5" fill="#475569" fontFamily="Inter, sans-serif">
          Corporate and fundraiser
        </text>
      </g>
      <g transform="translate(392 420)">
        <rect width="160" height="44" rx="22" fill="#2563EB" />
        <text x="80" y="28" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF" fontFamily="Inter, sans-serif">
          St. Louis, MO
        </text>
      </g>
    </svg>
  );
}
