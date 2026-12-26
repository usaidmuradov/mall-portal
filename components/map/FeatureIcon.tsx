import type { ReactNode } from "react";

import type { FeatureKind } from "@/lib/map";

/**
 * Hand-drawn inline SVG glyphs for map feature chips and the legend (Stage
 * 6.5): 16×16 box, `currentColor`, no icon library.
 */
export default function FeatureIcon({
  kind,
}: {
  kind: FeatureKind;
}): ReactNode {
  switch (kind) {
    case "entrance":
      return (
        <path
          d="M8 2.5v8.2M4.9 8L8 11.1 11.1 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case "stairs":
      return (
        <path
          d="M2.5 13.5h3v-3h3v-3h3v-3h2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case "escalator":
      return (
        <>
          <path
            d="M2.5 13.5L7 9h2l4.5-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4.4" cy="11.6" r="1.1" fill="currentColor" />
          <circle cx="11.6" cy="4.4" r="1.1" fill="currentColor" />
        </>
      );
    case "lift":
      return (
        <>
          <rect
            x="3.5"
            y="2.5"
            width="9"
            height="11"
            rx="1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M8 5.4L6.3 7.5h3.4z" fill="currentColor" />
          <path d="M8 10.6l1.7-2.1H6.3z" fill="currentColor" />
        </>
      );
    case "wc":
      return (
        <text
          x="8"
          y="11.2"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="700"
          fill="currentColor"
          className="font-mono"
        >
          WC
        </text>
      );
    case "parking":
      return (
        <text
          x="8"
          y="11.8"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill="currentColor"
          className="font-mono"
        >
          P
        </text>
      );
    case "atrium":
      return (
        <>
          <path
            d="M8 2.5l5 3v5l-5 3-5-3v-5z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="8" cy="8" r="1.2" fill="currentColor" />
        </>
      );
    case "playground":
      // Ladder + slide (kids' playground).
      return (
        <>
          <path
            d="M2.6 13.4h10.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M4.2 13.4V5.8M6.8 13.4V5.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M4.2 8.2h2.6M4.2 10.6h2.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M6.8 5.8l5.6 7.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
    case "lounge":
      // Bench with backrest (rest area).
      return (
        <>
          <path
            d="M3.2 6.6h9.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M4.4 6.6v3M11.6 6.6v3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M2.8 9.6h10.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M4.4 9.6v3.4M11.6 9.6v3.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );
    default:
      return (
        <path
          d="M2.5 8h11"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      );
  }
}
