import React, { useState } from 'react';
import LabelBadge from './LabelBadge.jsx';

export default function ChecklistPanel({ checklist, onChange, onSelectSource }) {
  const [newText, setNewText] = useState('');

  const handleToggle = (id) => {
    onChange(checklist.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  };

  const handleEdit = (id, text) => {
    onChange(checklist.map((item) => (item.id === id ? { ...item, text } : item)));
  };

  const handleRemove = (id) => {
    onChange(checklist.filter((item) => item.id !== id));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;
    onChange([
      ...checklist,
      {
        id: `chk-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: trimmed,
        status: 'To be confirmed',
        quote: null,
        sourceItemId: null,
        done: false,
      },
    ]);
    setNewText('');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e9da] px-4 py-3">
        <div>
          <h3 className="text-base font-semibold text-[#163a28]">Checklist</h3>
          <p className="text-xs text-[#3f5748]">
            Unresolved items show “To be confirmed”. Edit any row as the client answers.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#3f5748]">
          {checklist.filter((i) => i.done).length} / {checklist.length} checked
        </span>
      </div>

      <div className="divide-y divide-[#e5e9da]">
        {checklist.length === 0 ? (
          <p className="px-4 py-5 text-sm text-[#3f5748]">
            No checklist items yet. Add one below.
          </p>
        ) : (
          checklist.map((item) => {
            const isConfirmed = item.status === 'Confirmed';
            const mappedLabel = isConfirmed ? 'Confirmed' : item.quote ? 'Unclear' : 'Missing';
            const hasTbc = /to be confirmed/i.test(item.text) || !isConfirmed;

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-start gap-2.5 px-4 py-3 sm:flex-nowrap"
              >
                <label className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => handleToggle(item.id)}
                    aria-label={`Mark checklist item complete: ${item.text}`}
                    className="h-4 w-4 rounded border-[#3f5748] accent-[#163a28]"
                  />
                </label>

                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    value={item.text}
                    onChange={(e) => handleEdit(item.id, e.target.value)}
                    aria-label={`Checklist item text: ${item.text}`}
                    className={`min-h-[44px] w-full rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] px-3 py-2 text-sm focus:border-[#163a28] focus:bg-[#fffdf8] focus:outline-none ${
                      item.done ? 'text-[#3f5748] line-through' : 'text-[#163a28]'
                    }`}
                  />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <LabelBadge label={mappedLabel} />
                    {hasTbc && (
                      <span className="rounded border border-dashed border-[#a16c00] bg-[#fdf3d0] px-2 py-0.5 text-xs font-bold text-[#6b4800]">
                        To be confirmed
                      </span>
                    )}
                    {item.quote && item.sourceItemId && (
                      <button
                        type="button"
                        onClick={() => onSelectSource(item.sourceItemId)}
                        className="min-h-[44px] rounded-lg px-2 text-left text-xs font-medium text-[#163a28] underline hover:bg-[#ecfccb]"
                      >
                        Quote: “{item.quote}”
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label="Remove checklist item"
                  className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#fffdf8] px-3 py-2 text-xs font-medium text-[#3f5748] hover:bg-[#f8f6ee] hover:text-[#163a28]"
                >
                  Remove
                </button>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleAdd} className="flex flex-col gap-2 border-t border-[#e5e9da] p-4 sm:flex-row">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a checklist item..."
          aria-label="New checklist item"
          className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] px-3 py-2 text-sm text-[#163a28] placeholder:text-[#3f5748] focus:border-[#163a28] focus:bg-[#fffdf8] focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-lg border border-[#65a30d] bg-[#84cc16] px-4 py-2 text-sm font-semibold text-[#1a2e05] hover:bg-[#a3e635]"
        >
          Add item
        </button>
      </form>
    </div>
  );
}
