import React, { useState, useRef, useEffect } from 'react';
import { analyzeRequest, MAX_INPUT_LENGTH } from './engine/index.js';
import { SAMPLE_REQUESTS } from './data/samples.js';
import { copyToClipboard } from './utils/clipboard.js';
import { LABEL_META, LabelIcon } from './components/LabelBadge.jsx';
import SourceViewer from './components/SourceViewer.jsx';
import ReviewItemCard from './components/ReviewItemCard.jsx';
import ChecklistPanel from './components/ChecklistPanel.jsx';
import QuestionsPanel from './components/QuestionsPanel.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const FILTERS = ['All', 'Confirmed', 'Unclear', 'Missing'];
const TABS = [
  { id: 'brief', label: 'Brief' },
  { id: 'questions', label: 'Client questions' },
  { id: 'checklist', label: 'Checklist' },
];

function BriefReadyApp() {
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [filter, setFilter] = useState('All');
  const [activeItemId, setActiveItemId] = useState(null);
  const [activeTab, setActiveTab] = useState('brief');

  // Editable outputs (kept in memory only — nothing persisted)
  const [briefText, setBriefText] = useState('');
  const [checklist, setChecklist] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [briefCopied, setBriefCopied] = useState(false);
  const [briefCopyError, setBriefCopyError] = useState('');
  const briefTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (briefTimerRef.current) clearTimeout(briefTimerRef.current);
    };
  }, []);

  const runReview = (textToAnalyze) => {
    const res = analyzeRequest(textToAnalyze);
    if (!res.ok) {
      setError(res.error);
      setAnalysis(null);
      return;
    }
    setError('');
    setAnalysis(res);
    setFilter('All');
    setActiveItemId(null);
    setBriefText(res.draftBrief);
    setChecklist(res.checklist);
    setQuestions(res.questions);
    setBriefCopied(false);
    setBriefCopyError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runReview(inputText);
  };

  const handleLoadSample = (sample) => {
    setInputText(sample.text);
    setError('');
    runReview(sample.text);
  };

  const handleClear = () => {
    setInputText('');
    setError('');
    setAnalysis(null);
    setFilter('All');
    setActiveItemId(null);
    setActiveTab('brief');
    setBriefText('');
    setChecklist([]);
    setQuestions([]);
    setBriefCopied(false);
    setBriefCopyError('');
  };

  const handleSelectItem = (itemId) => {
    setActiveItemId(itemId);
    const el = document.getElementById(`review-item-${itemId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
  };

  const handleCopyBrief = async () => {
    const result = await copyToClipboard(briefText);
    if (result.ok) {
      setBriefCopyError('');
      setBriefCopied(true);
      if (briefTimerRef.current) clearTimeout(briefTimerRef.current);
      briefTimerRef.current = setTimeout(() => setBriefCopied(false), 2000);
    } else {
      setBriefCopied(false);
      setBriefCopyError('Could not copy. Select the text and copy it manually.');
    }
  };

  const filteredItems = analysis
    ? analysis.items.filter((i) => filter === 'All' || i.label === filter)
    : [];

  const isInputEmpty = !inputText.trim();
  const briefTbcCount = briefText
    .split('\n')
    .filter((line) => !line.startsWith('Note:') && /To be confirmed/i.test(line)).length;

  return (
    <ErrorBoundary onReset={handleClear}>
      <div className="min-h-screen bg-[#f8f6ee] text-[#163a28]">
        {/* Header */}
        <header className="border-b border-[#d6dcc9] bg-[#fffdf8]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#163a28] bg-[#163a28] text-sm font-bold text-[#ecfccb]">
                BR
              </div>
              <div>
                <h1 className="text-base font-bold text-[#163a28]">BriefReady</h1>
                <p className="text-xs text-[#3f5748]">
                  Turn vague project requests into clear, quote-checked briefs
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#86c99a] bg-[#e6f3ea] px-3 py-1 text-xs font-medium text-[#14532d]">
              <LabelIcon label="Confirmed" />
              Runs in your browser · nothing stored or sent
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6 sm:py-6">
          {/* Input Section */}
          <section className="rounded-xl border border-[#d6dcc9] bg-[#fffdf8] p-4 sm:p-5">
            <form onSubmit={handleSubmit}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label htmlFor="request-input" className="text-base font-semibold text-[#163a28]">
                  Paste a project request
                </label>
                <span
                  className={`text-xs ${
                    inputText.length > MAX_INPUT_LENGTH
                      ? 'font-semibold text-[#7a1e16]'
                      : 'text-[#3f5748]'
                  }`}
                >
                  {inputText.length.toLocaleString()} / {MAX_INPUT_LENGTH.toLocaleString()} chars
                </span>
              </div>

              <textarea
                id="request-input"
                rows={4}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Paste the client's message here..."
                className="mt-2 w-full resize-y rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] px-3.5 py-2.5 text-sm leading-relaxed text-[#163a28] placeholder:text-[#3f5748] focus:border-[#163a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#84cc16]"
              />

              {error && (
                <p
                  role="alert"
                  className="mt-2 rounded-lg border border-[#e09992] bg-[#fce8e6] px-3 py-2 text-sm font-medium text-[#7a1e16]"
                >
                  {error}
                </p>
              )}

              {/* Review button directly under the input */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={isInputEmpty}
                  className="min-h-[44px] rounded-lg border border-[#65a30d] bg-[#84cc16] px-5 py-2 text-sm font-semibold text-[#1a2e05] hover:bg-[#a3e635] disabled:cursor-not-allowed disabled:border-[#d6dcc9] disabled:bg-[#e5e9da] disabled:text-[#3f5748]"
                >
                  Review
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#fffdf8] px-4 py-2 text-sm font-medium text-[#163a28] hover:bg-[#f8f6ee]"
                >
                  Clear
                </button>
                <span className="text-xs text-[#3f5748]">
                  Plain JavaScript rules check — no API keys or backend.
                </span>
              </div>
            </form>

            {/* Illustrative samples */}
            <div className="mt-4 border-t border-[#e5e9da] pt-3">
              <p className="mb-2 text-xs font-medium text-[#3f5748]">
                Try an illustrative sample (team-written, not real client data):
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_REQUESTS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleLoadSample(sample)}
                    className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] px-3.5 py-2 text-xs font-semibold text-[#163a28] hover:border-[#65a30d] hover:bg-[#ecfccb]"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Empty state before review */}
          {!analysis && (
            <section className="rounded-xl border border-dashed border-[#b7c2a4] bg-[#fffdf8] px-6 py-8 text-center">
              <h2 className="text-base font-semibold text-[#163a28]">
                Paste a project request to begin
              </h2>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#3f5748]">
                Paste a client message above and click Review, or pick one of the illustrative samples to see confirmed quotes, vague phrases, missing details, a draft brief, client questions, and a checklist.
              </p>
            </section>
          )}

          {/* Review Results */}
          {analysis && (
            <>
              {/* Specific edge-case warnings (short input / no details found) */}
              {analysis.warnings && analysis.warnings.length > 0 && (
                <div className="space-y-2">
                  {analysis.warnings.map((warning, idx) => (
                    <p
                      key={idx}
                      role="status"
                      className="rounded-xl border border-[#e6c15a] bg-[#fdf3d0] px-4 py-3 text-sm font-medium text-[#6b4800]"
                    >
                      {warning}
                    </p>
                  ))}
                </div>
              )}

              {/* One-line Legend */}
              <div
                aria-label="Label legend"
                className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#d6dcc9] bg-[#fffdf8] px-4 py-2.5 text-xs text-[#163a28]"
              >
                <span className="font-semibold uppercase tracking-wide text-[#3f5748]">Legend:</span>
                {['Confirmed', 'Unclear', 'Missing'].map((label) => {
                  const meta = LABEL_META[label];
                  return (
                    <span key={label} className="inline-flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <LabelIcon label={label} />
                        {label}
                      </span>
                      <span className="text-[#3f5748]">{meta.description}</span>
                    </span>
                  );
                })}
              </div>

              {/* Readiness Bar & Filter Controls */}
              <section className="rounded-xl border border-[#d6dcc9] bg-[#fffdf8] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#3f5748]">
                      Readiness score
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-[#163a28]">
                      {analysis.readiness.label} ({analysis.readiness.percent}%)
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    {['Confirmed', 'Unclear', 'Missing'].map((label) => {
                      const count =
                        label === 'Confirmed'
                          ? analysis.readiness.confirmed
                          : label === 'Unclear'
                          ? analysis.readiness.unclear
                          : analysis.readiness.missing;
                      const meta = LABEL_META[label];
                      return (
                        <span
                          key={label}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 ${meta.badgeClass}`}
                        >
                          <LabelIcon label={label} />
                          {count} {label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#e5e9da]">
                  <div
                    className="h-full rounded-full bg-[#1f6b3a]"
                    style={{ width: `${analysis.readiness.percent}%` }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#3f5748]">
                  <span>
                    Automated quote check:{' '}
                    <strong className="text-[#163a28]">
                      {analysis.validation.confirmedPassed} of {analysis.validation.totalChecked}
                    </strong>{' '}
                    Confirmed items traced verbatim to the source request
                    {analysis.validation.downgradedCount > 0 && (
                      <strong className="ml-1 text-[#7a1e16]">
                        ({analysis.validation.downgradedCount} downgraded automatically)
                      </strong>
                    )}
                    .
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {FILTERS.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFilter(f)}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold ${
                          filter === f
                            ? 'border-[#163a28] bg-[#163a28] text-[#fffdf8]'
                            : 'border-[#d6dcc9] bg-[#f8f6ee] text-[#163a28] hover:bg-[#ecfccb]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Original Request (left / top on mobile) + Review Items (right / bottom on mobile) */}
              <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="lg:sticky lg:top-4">
                    <SourceViewer
                      sourceText={analysis.sourceText}
                      items={analysis.items}
                      vagueFlags={analysis.vagueFlags}
                      activeItemId={activeItemId}
                      onSelectItem={handleSelectItem}
                    />
                  </div>
                </div>

                <div className="space-y-3 lg:col-span-7">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#163a28]">
                      Extracted review items ({filteredItems.length})
                    </h3>
                    {activeItemId && (
                      <button
                        type="button"
                        onClick={() => setActiveItemId(null)}
                        className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#fffdf8] px-3 py-2 text-xs font-semibold text-[#163a28] hover:bg-[#ecfccb]"
                      >
                        Clear highlight
                      </button>
                    )}
                  </div>

                  {filteredItems.length === 0 ? (
                    <div className="rounded-xl border border-[#d6dcc9] bg-[#fffdf8] p-6 text-center text-sm text-[#3f5748]">
                      No items are labelled <strong>{filter}</strong> for this request. Choose <strong>All</strong> or another label to inspect the rest of the review.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredItems.map((item) => (
                        <ReviewItemCard
                          key={item.id}
                          item={item}
                          isActive={item.id === activeItemId}
                          onSelect={handleSelectItem}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Three Separate Tabs: Brief, Client questions, Checklist */}
              <section className="rounded-xl border border-[#d6dcc9] bg-[#fffdf8]">
                <div
                  role="tablist"
                  aria-label="Brief outputs"
                  className="flex flex-nowrap gap-1 overflow-x-auto border-b border-[#d6dcc9] bg-[#f8f6ee] px-2 pt-2"
                >
                  {TABS.map((tab) => {
                    const isSelected = activeTab === tab.id;
                    const badgeCount =
                      tab.id === 'questions'
                        ? questions.length
                        : tab.id === 'checklist'
                        ? checklist.length
                        : null;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`tab-${tab.id}`}
                        aria-selected={isSelected}
                        aria-controls={`panel-${tab.id}`}
                        onClick={() => setActiveTab(tab.id)}
                        className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-t-lg border border-b-0 px-4 py-2 text-sm font-semibold ${
                          isSelected
                            ? 'border-[#d6dcc9] bg-[#fffdf8] text-[#163a28] shadow-[inset_0_3px_0_#84cc16]'
                            : 'border-transparent bg-transparent text-[#3f5748] hover:bg-[#ecfccb] hover:text-[#163a28]'
                        }`}
                      >
                        {tab.label}
                        {badgeCount !== null ? ` (${badgeCount})` : ''}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Panel: Brief */}
                {activeTab === 'brief' && (
                  <div id="panel-brief" role="tabpanel" aria-labelledby="tab-brief">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e9da] px-4 py-3">
                      <div>
                        <h3 className="text-base font-semibold text-[#163a28]">Brief</h3>
                        <p className="text-xs text-[#3f5748]">
                          Built only from Confirmed quotes. Unresolved fields read “To be confirmed”.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setBriefText(analysis.draftBrief);
                            setBriefCopyError('');
                          }}
                          className="min-h-[44px] rounded-lg border border-[#d6dcc9] bg-[#fffdf8] px-3.5 py-2 text-sm font-medium text-[#163a28] hover:bg-[#f8f6ee]"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyBrief}
                          className="min-h-[44px] rounded-lg border border-[#65a30d] bg-[#84cc16] px-4 py-2 text-sm font-semibold text-[#1a2e05] hover:bg-[#a3e635]"
                        >
                          {briefCopied ? 'Copied' : 'Copy brief'}
                        </button>
                      </div>
                    </div>

                    {briefCopyError && (
                      <p
                        role="alert"
                        className="mx-4 mt-3 rounded-lg border border-[#e09992] bg-[#fce8e6] px-3 py-2 text-xs font-medium text-[#7a1e16]"
                      >
                        {briefCopyError}
                      </p>
                    )}

                    <div className="p-4">
                      {briefTbcCount > 0 && (
                        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#edd385] bg-[#fef7e0] px-3 py-2 text-xs text-[#6b4800]">
                          <span className="rounded border border-dashed border-[#a16c00] bg-[#fdf3d0] px-2 py-0.5 font-bold">
                            To be confirmed
                          </span>
                          <span>
                            {briefTbcCount} unresolved {briefTbcCount === 1 ? 'field needs' : 'fields need'} the client’s answer before sending this brief.
                          </span>
                        </div>
                      )}

                      <textarea
                        rows={16}
                        value={briefText}
                        onChange={(e) => setBriefText(e.target.value)}
                        aria-label="Editable draft brief"
                        className="w-full resize-y rounded-lg border border-[#d6dcc9] bg-[#f8f6ee] p-3.5 text-sm leading-relaxed text-[#163a28] focus:border-[#163a28] focus:bg-[#fffdf8] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Tab Panel: Client questions */}
                {activeTab === 'questions' && (
                  <div id="panel-questions" role="tabpanel" aria-labelledby="tab-questions">
                    <QuestionsPanel
                      questions={questions}
                      onChange={setQuestions}
                      onSelectSource={handleSelectItem}
                    />
                  </div>
                )}

                {/* Tab Panel: Checklist */}
                {activeTab === 'checklist' && (
                  <div id="panel-checklist" role="tabpanel" aria-labelledby="tab-checklist">
                    <ChecklistPanel
                      checklist={checklist}
                      onChange={setChecklist}
                      onSelectSource={handleSelectItem}
                    />
                  </div>
                )}
              </section>
            </>
          )}
        </main>

        {/* Responsible Design Footer */}
        <footer className="mt-8 border-t border-[#d6dcc9] bg-[#fffdf8]">
          <div className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-[#3f5748] sm:px-6">
            <p className="font-semibold text-[#163a28]">Responsible design &amp; privacy</p>
            <p className="mt-1">
              Your pasted request stays in browser memory only — nothing is saved to localStorage, cookies, or sent to any server. BriefReady uses a plain JavaScript rules-based extractor with no external integrations or AI APIs, so it may miss unfamiliar phrasing. Review every field and quote before sending anything to a client.
            </p>
            <p className="mt-2">
              BriefReady · Team Melexis (solo: Manoj Chaudhary) · Built for Unstop Hackathon Round 2
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return <BriefReadyApp />;
}
