import React from 'react';

interface CouponTicketProps {
  couponCount?: string;
  className?: string;
}

export const CouponTicket: React.FC<CouponTicketProps> = ({
  couponCount = '1+',
  className = 'w-full max-w-[310px]',
}) => {
  const outerTicketPath = `
    M 10 0
    L 270 0
    A 10 10 0 0 0 280 10
    L 280 61
    A 14 14 0 0 0 280 89
    L 280 140
    A 10 10 0 0 0 270 150
    L 10 150
    A 10 10 0 0 0 0 140
    L 0 89
    A 14 14 0 0 0 0 61
    L 0 10
    A 10 10 0 0 0 10 0
    Z
  `;

  return (
    <svg
      viewBox="0 0 280 150"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="ticketCardboard" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#eed282" />
          <stop offset="25%" stopColor="#e2b85c" />
          <stop offset="65%" stopColor="#caa042" />
          <stop offset="100%" stopColor="#ab7b22" />
        </linearGradient>

        <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6c8" stopOpacity="0.45" />
          <stop offset="70%" stopColor="#f5cf6d" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#b38128" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="giftCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#cf2639" />
          <stop offset="60%" stopColor="#a31625" />
          <stop offset="100%" stopColor="#750c18" />
        </linearGradient>

        <linearGradient id="lidCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e33348" />
          <stop offset="100%" stopColor="#ad1728" />
        </linearGradient>

        <linearGradient id="ribbonGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff5c7" />
          <stop offset="50%" stopColor="#f5cd62" />
          <stop offset="100%" stopColor="#bd8928" />
        </linearGradient>

        <filter id="ticketShadow" x="-10%" y="-10%" width="125%" height="130%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#3d210a" floodOpacity="0.35" />
        </filter>
      </defs>

      <path
        d={outerTicketPath}
        fill="url(#ticketCardboard)"
        stroke="#4f3010"
        strokeWidth="2.5"
        filter="url(#ticketShadow)"
      />

      <ellipse cx="140" cy="75" rx="120" ry="60" fill="url(#centerGlow)" pointerEvents="none" />

      <rect
        x="14"
        y="10"
        width="252"
        height="130"
        rx="4"
        fill="none"
        stroke="#8d2218"
        strokeWidth="2"
      />

      <text
        x="78"
        y="102"
        textAnchor="middle"
        fontFamily="'Impact', 'Arial Black', sans-serif"
        fontWeight="900"
        fontSize="68"
        fill="#2a1506"
        style={{ filter: 'drop-shadow(0 1px 0 rgba(255, 255, 255, 0.4))' }}
      >
        {couponCount || '1+'}
      </text>

      <g transform="translate(186, 75) scale(1.08) translate(-50, -50)">
        <ellipse cx="50" cy="86" rx="27" ry="6" fill="#3d1c0b" fillOpacity="0.34" />

        <rect
          x="26"
          y="47"
          width="48"
          height="35"
          rx="5"
          fill="url(#giftCrimson)"
          stroke="#42080f"
          strokeWidth="2.5"
        />

        <rect
          x="44"
          y="47"
          width="12"
          height="35"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.2"
        />

        <rect
          x="26"
          y="62"
          width="48"
          height="9"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.2"
        />

        <rect
          x="23"
          y="38"
          width="54"
          height="12"
          rx="3.5"
          fill="url(#lidCrimson)"
          stroke="#42080f"
          strokeWidth="2.5"
        />

        <rect
          x="44"
          y="38"
          width="12"
          height="12"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.2"
        />

        <path
          d="M45 42 Q36 53 31 63 Q37 61 42 55 Z"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.2"
        />
        <path
          d="M55 42 Q64 53 69 63 Q63 61 58 55 Z"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.2"
        />

        <path
          d="M48 39 C39 24 23 27 31 39 C37 43 45 40 48 39 Z"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.8"
        />
        <path
          d="M44 38 C39 31 31 32 35 38"
          stroke="#91590f"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />

        <path
          d="M52 39 C61 24 77 27 69 39 C63 43 55 40 52 39 Z"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.8"
        />
        <path
          d="M56 38 C61 31 69 32 65 38"
          stroke="#91590f"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />

        <ellipse
          cx="50"
          cy="39"
          rx="5.5"
          ry="5"
          fill="url(#ribbonGold)"
          stroke="#704408"
          strokeWidth="1.8"
        />

        <path
          d="M20 28 L21.5 31.5 L25 33 L21.5 34.5 L20 38 L18.5 34.5 L15 33 L18.5 31.5 Z"
          fill="#fffbe6"
          opacity="0.9"
        />
        <path
          d="M78 25 L79.2 27.5 L82 28.5 L79.2 29.5 L78 32 L76.8 29.5 L74 28.5 L76.8 27.5 Z"
          fill="#fffbe6"
          opacity="0.9"
        />
      </g>
    </svg>
  );
};
