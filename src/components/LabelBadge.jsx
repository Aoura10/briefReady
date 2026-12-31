import React from 'react';

export const LABEL_META = {
  Confirmed: {
    label: 'Confirmed',
    description: 'Exact phrase found in the request',
    badgeClass: 'border-[#86c99a] bg-[#e6f3ea] text-[#14532d]',
    activeBorderClass: 'border-[#1f6b3a] ring-2 ring-[#86c99a]',
    quoteBoxClass: 'border-[#b7dec2] bg-[#eef7f0] text-[#14532d]',
    markClass: 'bg-[#d4ebd9] text-[#103d22]',
  },
  Unclear: {
    label: 'Unclear',
    description: 'Vague phrase needing clarification',
    badgeClass: 'border-[#e6c15a] bg-[#fdf3d0] text-[#6b4800]',
    activeBorderClass: 'border-[#a16c00] ring-2 ring-[#e6c15a]',
    quoteBoxClass: 'border-[#edd385] bg-[#fef7e0] text-[#6b4800]',
    markClass: 'bg-[#fbe8a6] text-[#4f3500]',
  },
  Missing: {
    label: 'Missing',
    description: 'Important detail not stated',
    badgeClass: 'border-[#e09992] bg-[#fce8e6] text-[#7a1e16]',
    activeBorderClass: 'border-[#9f2c22] ring-2 ring-[#e09992]',
    quoteBoxClass: 'border-[#e6c2be] bg-[#fdf1f0] text-[#7a1e16]',
    markClass: 'bg-[#f8d7d3] text-[#5e1610]',
  },
};

export function LabelIcon({ label, className = 'h-3.5 w-3.5 shrink-0' }) {
  if (label === 'Confirmed') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <circle cx="8" cy="8" r="6.25" />
        <path d="M5.25 8.25 7.1 10.1l3.65-4.1" />
      </svg>
    );
  }

  if (label === 'Unclear') {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <circle cx="8" cy="8" r="6.25" />
        <path d="M6.4 6.1a1.7 1.7 0 0 1 3.3.55c0 1.05-1.7 1.35-1.7 2.45" />
        <circle cx="8" cy="11.5" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M5.5 8h5" />
    </svg>
  );
}

export default function LabelBadge({ label }) {
  const meta = LABEL_META[label] || LABEL_META.Unclear;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
    >
      <LabelIcon label={meta.label} />
      {meta.label}
    </span>
  );
}
