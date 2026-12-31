import React, { useState, useRef, useEffect } from 'react';
import { formatQuestionsForCopy } from '../engine/generate.js';
import { copyToClipboard } from '../utils/clipboard.js';

export default function QuestionsPanel({ questions, onChange, onSelectSource }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const formatted = formatQuestionsForCopy(questions);
    const result = await copyToClipboard(formatted);
    if (result.ok) {
      setCopyError('');
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } else {
      setCopied(false);
      setCopyError('Could not copy. Select the text and copy it manually.');
    }
  };

  const handleEdit = (id, text) => {
    onChange(questions.map((q) => (q.id === id ? { ...q, text } : q)));
  };

  const handleRemove = (id) => {
    onChange(questions.filter((q) => q.id !== id));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e9da] px-4 py-3">
        <div>
          <h3 className="text-base font-semibold text-[#163a28]">
            Client questions ({questions.length})
          </h3>
          <p className="text-xs text-[#3f5748]">
            Prioritised from Missing and Unclear items. Edit wording before copying.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={questions.length === 0}
          className="min-h-[44px] rounded-lg border border-[#65a30d] bg-[#84cc16] px-4 py-2 text-sm font-semibold text-[#1a2e05] hover:bg-[#a3e635] disabled:cursor-not-allowed disabled:border-[#d6dcc9] disabled:bg-[#e5e9da] disabled:text-[#3f5748]"
        >
          {copied ? 'Copied' : 'Copy questions'}
        </button>
      </div>

      {copyError && (
        <p
          role="alert"
          className="mx-4 mt-3 rounded-lg border border-[#e09992] bg-[#fce8e6] px-3 py-2 text-xs font-medium text-[#7a1e16]"
        >
          {copyError}
        </p>
      )}

      <div className="divide-y divide-[#e5e9da]">
        {questions.length === 0 ? (
          <p className="px-4 py-5 text-sm text-[#3f5748]">
            No unanswered questions left. Review the Brief tab once more before sending.
          </p>
        ) : (
          questions.map((q, index) => (
            <div key={q.id} className="flex flex-wrap items-start gap-3 px-4 py-3 sm:flex-nowrap">
              <span className="mt-2.5 text-sm font-semibold text-[#3f5748]">{index + 1}.</span>
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#d6dcc9] bg-[#f8f6ee] px-2.5 py-0.5 text-xs font-semibold text-[#163a28]">
                    {q.priority} priority
                  </span>
                  {q.quote && q.sourceItemId && (
                    <button
                      type="button"
                      onClick={() => onSelectSource(q.sourceItemId)}
                      className="min-h-[44px] rounded-lg px-2 text-left text-xs font-medium text-[#163a28] underline hover:bg-[#ecfccb]"
                    >
                      From: “{q.quote}”
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={q.text}
                  onChange={(e) => handleEdit(q.id, e.target.value)}
                  aria-label={`Client question ${index + 1}`}
                  className="w-full resize-y rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] px-3 py-2 text-sm text-[#163a28] focus:border-[#163a28] focus:bg-[#fffdf8] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemove(q.id)}
                aria-label={`Remove question ${index + 1}`}
                className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#fffdf8] px-3 py-2 text-xs font-medium text-[#3f5748] hover:bg-[#f8f6ee] hover:text-[#163a28]"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
