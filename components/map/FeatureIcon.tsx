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
    case "exit":
      return (
        <path
          d="M8 13.5V5.3M4.9 8L8 4.9 11.1 8"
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
    case "info":
      return (
        <>
          <circle
            cx="8"
            cy="8"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M8 7.2v4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="8" cy="4.9" r="0.9" fill="currentColor" />
        </>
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
