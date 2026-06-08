import type { SVGProps } from "react";

/**
 * Hand-drawn illustration set. Rough, slightly wobbly strokes (round caps, open
 * paths) to keep the wabi-sabi, made-by-hand feeling. All inherit `currentColor`
 * so they pick up the surrounding accent.
 */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function Squiggle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 24" {...props}>
      <path d="M3 14c8-12 18 8 27-2s18 10 28-1 19 8 28-2" {...stroke} />
    </svg>
  );
}

export function Sparkle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path
        d="M24 4c1 11 5 15 16 16-11 1-15 5-16 16-1-11-5-15-16-16 11-1 15-5 16-16Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Star(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path
        d="M24 5l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z"
        {...stroke}
        strokeWidth={2.4}
      />
    </svg>
  );
}

export function Arc(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 60" {...props}>
      <path d="M6 54C18 14 102 14 114 54" {...stroke} />
    </svg>
  );
}

export function Spiral(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 60 60" {...props}>
      <path
        d="M30 30c0-6 9-6 9 0s-12 9-15 0 12-18 21-6-9 27-27 18"
        {...stroke}
        strokeWidth={2.4}
      />
    </svg>
  );
}

/** A friendly idea-doodle: a lightbulb made of a quiz speech-bubble. */
export function IdeaBulb(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 96 96" {...props}>
      <path
        d="M48 10c-17 0-29 12-29 27 0 10 5 16 11 22 3 3 4 6 4 10h28c0-4 1-7 4-10 6-6 11-12 11-22 0-15-12-27-29-27Z"
        {...stroke}
      />
      <path d="M36 81h24M40 89h16" {...stroke} />
      <path d="M48 34v10m0 0 8-6m-8 6-8-6" {...stroke} strokeWidth={2.6} />
    </svg>
  );
}

/** Hero composition: a stack of quiz cards, sparks, and a posing question mark. */
export function HeroScene(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 360 320" {...props}>
      {/* back card */}
      <g transform="rotate(-7 150 170)">
        <rect
          x="56"
          y="92"
          width="180"
          height="150"
          rx="22"
          fill="var(--color-moss-soft)"
          stroke="var(--color-ink)"
          strokeWidth={3}
        />
      </g>
      {/* mid card */}
      <g transform="rotate(5 190 160)">
        <rect
          x="96"
          y="78"
          width="190"
          height="160"
          rx="24"
          fill="var(--color-ochre-soft)"
          stroke="var(--color-ink)"
          strokeWidth={3}
        />
        <path
          d="M118 120h120M118 142h96M118 164h120M118 186h72"
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.6}
        />
      </g>
      {/* front pill = answer */}
      <g transform="rotate(-3 150 250)">
        <rect
          x="92"
          y="232"
          width="150"
          height="46"
          rx="23"
          fill="var(--color-clay)"
          stroke="var(--color-ink)"
          strokeWidth={3}
        />
        <path
          d="M112 255l9 9 18-20"
          fill="none"
          stroke="var(--color-cream)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {/* big question mark */}
      <text
        x="276"
        y="120"
        fontFamily="var(--font-bricolage)"
        fontSize="96"
        fontWeight="700"
        fill="var(--color-clay)"
        stroke="var(--color-ink)"
        strokeWidth={2}
      >
        ?
      </text>
      {/* sparks */}
      <path
        d="M300 150c.6 6 3 8 9 9-6 .6-8 3-9 9-.6-6-3-8-9-9 6-.6 8-3 9-9Z"
        fill="var(--color-rose)"
        stroke="var(--color-ink)"
        strokeWidth={1.6}
      />
      <path
        d="M40 64c.6 6 3 8 9 9-6 .6-8 3-9 9-.6-6-3-8-9-9 6-.6 8-3 9-9Z"
        fill="var(--color-indigo)"
        stroke="var(--color-ink)"
        strokeWidth={1.6}
      />
      <path
        d="M30 200c10-14 30-14 40 0"
        fill="none"
        stroke="var(--color-indigo)"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Empty-state doodle: an empty bowl waiting to be filled. */
export function EmptyBowl(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 160 120" {...props}>
      <path d="M20 52h120c0 30-22 52-60 52S20 82 20 52Z" {...stroke} />
      <path d="M12 52h136" {...stroke} />
      <path d="M62 30c4-8 12-8 16 0M86 24c3-6 10-6 13 0" {...stroke} strokeWidth={2.4} />
    </svg>
  );
}
