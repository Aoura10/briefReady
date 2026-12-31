import React from 'react';
import { CATEGORY_LABELS } from '../engine/extract.js';
import LabelBadge, { LABEL_META } from './LabelBadge.jsx';

function isSingleWordQuote(quote) {
  if (typeof quote !== 'string') return false;
  const parts = quote.trim().split(/\s+/).filter(Boolean);
  return parts.length === 1;
}

export default function ReviewItemCard({ item, isActive, onSelect }) {
  const meta = LABEL_META[item.label] || LABEL_META.Unclear;
  const catLabel = CATEGORY_LABELS[item.category] || item.category;
  const showShortQuoteNote = item.label === 'Confirmed' && isSingleWordQuote(item.quote);

  return (
    <div
      id={`review-item-${item.id}`}
      onClick={() => onSelect(item.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item.id);
        }
      }}
      className={`cursor-pointer rounded-xl border bg-[#fffdf8] p-3.5 ${
        isActive ? meta.activeBorderClass : 'border-[#d6dcc9] hover:border-[#3f5748]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#3f5748]">
          {catLabel}
        </span>
        <LabelBadge label={item.label} />
      </div>

      <p className="mt-1.5 break-words text-sm font-semibold text-[#163a28]">{item.title}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#3f5748]">{item.reason}</p>

      {item.quote ? (
        <div className={`mt-2.5 break-words rounded-lg border px-2.5 py-2 text-xs ${meta.quoteBoxClass}`}>
          <span className="font-semibold">Source quote:</span> “{item.quote}”
        </div>
      ) : (
        <div className={`mt-2.5 rounded-lg border px-2.5 py-2 text-xs ${meta.quoteBoxClass}`}>
          {item.label === 'Missing'
            ? 'Not stated in the original request.'
            : 'No verbatim phrase cited.'}
        </div>
      )}

      {showShortQuoteNote && (
        <p className="mt-2 rounded-lg border border-[#e6c15a] bg-[#fdf3d0] px-2.5 py-1.5 text-xs font-medium text-[#6b4800]">
          Short quote “{item.quote}”: check that the client clearly asked for this.
        </p>
      )}

      {item.downgraded && item.validationNote && (
        <p className="mt-2 rounded-lg border border-[#e09992] bg-[#fce8e6] px-2.5 py-1.5 text-xs font-medium text-[#7a1e16]">
          {item.validationNote}
        </p>
      )}
    </div>
  );
}
