import React, { useMemo } from 'react';
import { LABEL_META, LabelIcon } from './LabelBadge.jsx';

// Renders the original request safely as plain React text nodes (no HTML injection).
// Splits sourceText into non-overlapping spans so every quoted Confirmed or Unclear
// phrase can be highlighted and clicked to jump to its matching review item.
function buildSegments(sourceText, items, activeItemId) {
  const quoted = items
    .filter(
      (i) =>
        (i.label === 'Confirmed' || i.label === 'Unclear') &&
        typeof i.startIndex === 'number' &&
        typeof i.endIndex === 'number' &&
        i.endIndex > i.startIndex &&
        i.startIndex >= 0 &&
        i.endIndex <= sourceText.length
    )
    .sort((a, b) => {
      if (a.id === activeItemId && b.id !== activeItemId) return -1;
      if (b.id === activeItemId && a.id !== activeItemId) return 1;
      return a.startIndex - b.startIndex || b.endIndex - a.endIndex;
    });

  const points = new Set([0, sourceText.length]);
  for (const q of quoted) {
    points.add(q.startIndex);
    points.add(q.endIndex);
  }
  const sortedPoints = Array.from(points).sort((a, b) => a - b);

  const segments = [];
  for (let idx = 0; idx < sortedPoints.length - 1; idx++) {
    const start = sortedPoints[idx];
    const end = sortedPoints[idx + 1];
    if (start >= end) continue;

    const covering = quoted.filter((q) => q.startIndex <= start && q.endIndex >= end);
    if (covering.length === 0) {
      segments.push({ start, end, text: sourceText.slice(start, end), match: null });
    } else {
      const chosen =
        covering.find((c) => c.id === activeItemId) ||
        covering
          .slice()
          .sort((a, b) => {
            if (a.label !== b.label) return a.label === 'Unclear' ? -1 : 1;
            return (a.endIndex - a.startIndex) - (b.endIndex - b.startIndex);
          })[0];
      segments.push({
        start,
        end,
        text: sourceText.slice(start, end),
        match: chosen,
        isActive: covering.some((c) => c.id === activeItemId),
      });
    }
  }
  return segments;
}

export default function SourceViewer({ sourceText, items, vagueFlags, activeItemId, onSelectItem }) {
  const segments = useMemo(
    () => buildSegments(sourceText, items, activeItemId),
    [sourceText, items, activeItemId]
  );

  return (
    <div className="rounded-xl border border-[#d6dcc9] bg-[#fffdf8]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e9da] px-4 py-3">
        <div>
          <h3 className="text-base font-semibold text-[#163a28]">Original request</h3>
          <p className="text-xs text-[#3f5748]">Click any highlighted phrase to focus its item.</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1 text-[#14532d]">
            <LabelIcon label="Confirmed" /> Confirmed
          </span>
          <span className="inline-flex items-center gap-1 text-[#6b4800]">
            <LabelIcon label="Unclear" /> Unclear
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="whitespace-pre-wrap break-words rounded-lg border border-[#e5e9da] bg-[#f8f6ee] p-4 text-sm leading-relaxed text-[#163a28]">
          {segments.map((seg) => {
            if (!seg.match) {
              return <React.Fragment key={seg.start}>{seg.text}</React.Fragment>;
            }
            const meta = LABEL_META[seg.match.label] || LABEL_META.Unclear;
            return (
              <mark
                key={seg.start}
                onClick={() => onSelectItem(seg.match.id)}
                title={`${seg.match.label}: ${seg.match.title}`}
                className={`quote-highlight cursor-pointer ${meta.markClass} ${
                  seg.isActive ? 'quote-highlight-active font-semibold' : ''
                }`}
              >
                {seg.text}
              </mark>
            );
          })}
        </div>

        <div className="mt-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#3f5748]">
            Flagged vague terms ({vagueFlags.length})
          </h4>
          {vagueFlags.length === 0 ? (
            <p className="text-xs text-[#3f5748]">
              No vague phrases matched the rules list. Still check manually for implied assumptions.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {vagueFlags.map((flag) => {
                const matchingItem = items.find(
                  (i) =>
                    i.label === 'Unclear' &&
                    i.startIndex === flag.startIndex &&
                    i.endIndex === flag.endIndex
                );
                const isActive = matchingItem && matchingItem.id === activeItemId;
                return (
                  <button
                    key={flag.id}
                    type="button"
                    onClick={() => matchingItem && onSelectItem(matchingItem.id)}
                    title={flag.reason}
                    className={`min-h-[44px] rounded-lg border px-3 py-2 text-left text-xs ${
                      isActive
                        ? 'border-[#a16c00] bg-[#fbe8a6] font-semibold text-[#4f3500]'
                        : 'border-[#e6c15a] bg-[#fdf3d0] text-[#6b4800] hover:bg-[#fbe8a6]'
                    }`}
                  >
                    “{flag.term}”
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
