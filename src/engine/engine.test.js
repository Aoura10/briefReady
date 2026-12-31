import { describe, it, expect } from 'vitest';
import {
  analyzeRequest,
  validateConfirmedQuotes,
  formatQuestionsForCopy,
  MAX_INPUT_LENGTH,
} from './index.js';
import { SAMPLE_REQUESTS } from '../data/samples.js';

describe('validateConfirmedQuotes (automated no-assumptions-as-facts gate)', () => {
  const source = 'Our cafe needs a menu page. Make it fresh and fun, and get it done soon.';

  it('keeps Confirmed items whose quote appears verbatim in source text', () => {
    const { items, report } = validateConfirmedQuotes(
      [
        {
          id: 'c1',
          category: 'deliverable',
          label: 'Confirmed',
          title: 'menu page',
          quote: 'menu page',
        },
      ],
      source
    );

    expect(items[0].label).toBe('Confirmed');
    expect(items[0].quoteVerified).toBe(true);
    expect(source.slice(items[0].startIndex, items[0].endIndex)).toBe('menu page');
    expect(report.confirmedPassed).toBe(1);
    expect(report.downgradedCount).toBe(0);
  });

  it('downgrades Confirmed items with no quote to Missing', () => {
    const { items, report } = validateConfirmedQuotes(
      [
        {
          id: 'c2',
          category: 'constraint',
          label: 'Confirmed',
          title: 'Budget is $500',
          quote: null,
        },
      ],
      source
    );

    expect(items[0].label).toBe('Missing');
    expect(items[0].downgraded).toBe(true);
    expect(items[0].originalLabel).toBe('Confirmed');
    expect(report.downgradedCount).toBe(1);
  });

  it('downgrades Confirmed items whose quote is altered or fabricated to Unclear', () => {
    const { items, report } = validateConfirmedQuotes(
      [
        {
          id: 'c3',
          category: 'feature',
          label: 'Confirmed',
          title: 'Online payments',
          quote: 'accept credit card payments',
        },
        {
          id: 'c4',
          category: 'date',
          label: 'Confirmed',
          title: 'Deadline Friday',
          quote: 'MENU PAGE', // case mismatch — not verbatim
        },
      ],
      source
    );

    expect(items[0].label).toBe('Unclear');
    expect(items[0].quote).toBeNull();
    expect(items[0].downgraded).toBe(true);
    expect(items[1].label).toBe('Unclear');
    expect(items[1].quote).toBeNull();
    expect(items[1].downgraded).toBe(true);
    expect(report.downgradedCount).toBe(2);
    expect(report.confirmedPassed).toBe(0);
  });

  it('strips fabricated quotes from Unclear items', () => {
    const { items, report } = validateConfirmedQuotes(
      [
        {
          id: 'u1',
          category: 'constraint',
          label: 'Unclear',
          title: 'Style direction',
          quote: 'invented phrase not in source',
        },
      ],
      source
    );

    expect(items[0].label).toBe('Unclear');
    expect(items[0].quote).toBeNull();
    expect(items[0].quoteVerified).toBe(false);
    expect(report.invalidUnclearQuotes).toBe(1);
  });

  it('re-resolves exact indices when provided offsets are stale', () => {
    const { items } = validateConfirmedQuotes(
      [
        {
          id: 'c5',
          category: 'deliverable',
          label: 'Confirmed',
          title: 'menu page',
          quote: 'menu page',
          startIndex: 0,
          endIndex: 5,
        },
      ],
      source
    );

    expect(items[0].label).toBe('Confirmed');
    expect(source.slice(items[0].startIndex, items[0].endIndex)).toBe('menu page');
  });
});

describe('analyzeRequest — end-to-end sample requests', () => {
  for (const sample of SAMPLE_REQUESTS) {
    it(`maintains exact quote backing and consistent counts for "${sample.title}"`, () => {
      const result = analyzeRequest(sample.text);
      expect(result.ok).toBe(true);
      expect(result.validation.downgradedCount).toBe(0);

      const confirmed = result.items.filter((i) => i.label === 'Confirmed');
      const unclear = result.items.filter((i) => i.label === 'Unclear');
      const missing = result.items.filter((i) => i.label === 'Missing');

      // Readiness arithmetic must match displayed items exactly
      expect(result.readiness.confirmed).toBe(confirmed.length);
      expect(result.readiness.unclear).toBe(unclear.length);
      expect(result.readiness.missing).toBe(missing.length);
      expect(result.readiness.total).toBe(result.items.length);
      expect(result.readiness.label).toBe(
        `${confirmed.length} of ${result.items.length} details confirmed`
      );

      // Every single Confirmed item must trace verbatim to sourceText
      for (const item of confirmed) {
        expect(item.quote).toBeTruthy();
        expect(sample.text.includes(item.quote)).toBe(true);
        expect(sample.text.slice(item.startIndex, item.endIndex)).toBe(item.quote);
      }

      // Every quoted Unclear item must trace verbatim to sourceText
      for (const item of unclear) {
        if (item.quote !== null) {
          expect(sample.text.includes(item.quote)).toBe(true);
        }
      }
    });
  }

  it('flags Cafe vague terms and missing details honestly', () => {
    const cafe = SAMPLE_REQUESTS.find((s) => s.id === 'cafe');
    const result = analyzeRequest(cafe.text);
    const vagueTerms = result.vagueFlags.map((v) => v.term.toLowerCase());

    expect(vagueTerms).toContain('fresh and fun');
    expect(vagueTerms).toContain('soon');
    expect(vagueTerms).toContain('usual photos');
    expect(result.draftBrief).toContain('To be confirmed');
    expect(result.questions.length).toBeGreaterThan(0);
    expect(formatQuestionsForCopy(result.questions)).toContain('[High]');
  });

  it('flags Bakery relative deadline "by Friday" as Unclear, not Confirmed', () => {
    const bakery = SAMPLE_REQUESTS.find((s) => s.id === 'bakery');
    const result = analyzeRequest(bakery.text);
    const fridayItem = result.items.find(
      (i) => i.quote && i.quote.toLowerCase().includes('friday')
    );

    expect(fridayItem).toBeDefined();
    expect(fridayItem.label).toBe('Unclear');
    expect(result.draftBrief).toContain('4. Timeline & Dates\n- To be confirmed');
  });

  it('extracts Confirmed date, budget, tech, and owner on the detailed sample', () => {
    const detailed = SAMPLE_REQUESTS.find((s) => s.id === 'detailed');
    const result = analyzeRequest(detailed.text);

    expect(detailed.text).toBeTruthy();
    expect(result.items.some((i) => i.label === 'Confirmed' && i.category === 'date' && i.quote === '2027-02-15')).toBe(true);
    expect(result.items.some((i) => i.label === 'Confirmed' && i.category === 'constraint' && i.title === 'Budget: $1,500' && i.quote === 'Budget is $1,500')).toBe(true);
    expect(result.items.some((i) => i.label === 'Confirmed' && i.category === 'constraint' && i.quote === 'WordPress')).toBe(true);
    expect(result.items.some((i) => i.label === 'Confirmed' && i.category === 'responsibility')).toBe(true);
    // Date-only Confirmed deadline still asks for time and timezone in brief and client questions
    expect(result.draftBrief).toContain('Deadline: 2027-02-15 (quote: "2027-02-15") — time and timezone: To be confirmed');
    expect(
      result.questions.some(
        (q) => q.quote === '2027-02-15' && q.text.toLowerCase().includes('time and timezone')
      )
    ).toBe(true);
    // Single Missing item appears in checklist as "To be confirmed"
    const missing = result.items.filter((i) => i.label === 'Missing');
    expect(missing).toHaveLength(1);
    expect(missing[0].title).toBe('What "done" means');
    expect(
      result.checklist.some((c) => c.text.includes('What "done" means') && c.text.includes('To be confirmed'))
    ).toBe(true);
  });

  it('is idempotent when called twice on the same input', () => {
    const text = SAMPLE_REQUESTS[0].text;
    const first = analyzeRequest(text);
    const second = analyzeRequest(text);

    expect(second.items).toEqual(first.items);
    expect(second.readiness).toEqual(first.readiness);
    expect(second.questions).toEqual(first.questions);
    expect(second.draftBrief).toEqual(first.draftBrief);
  });
});

describe('analyzeRequest — bad, empty, and edge inputs', () => {
  it('rejects empty and whitespace-only requests with the exact prompt message', () => {
    const empty = analyzeRequest('');
    const ws = analyzeRequest('   \n\t  ');
    expect(empty.ok).toBe(false);
    expect(empty.error).toBe('Paste a project request to review.');
    expect(ws.ok).toBe(false);
    expect(ws.error).toBe('Paste a project request to review.');
  });

  it('rejects oversized inputs over MAX_INPUT_LENGTH with the exact message', () => {
    const tooLong = 'a'.repeat(MAX_INPUT_LENGTH + 1);
    const result = analyzeRequest(tooLong);
    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      'This request is over the 20,000-character limit. Shorten it or split it into separate requests.'
    );
  });

  it('warns on very short input (under 15 words) without blocking review', () => {
    const short = analyzeRequest('Build a website by Friday.');
    expect(short.ok).toBe(true);
    expect(short.warnings).toContain(
      "This request is very short, so most details will be Missing. Add the client's deliverables, deadline, or budget if you have them."
    );
  });

  it('warns when no details at all are found (for example "hello")', () => {
    const hello = analyzeRequest('hello');
    expect(hello.ok).toBe(true);
    expect(hello.noDetailsFound).toBe(true);
    expect(hello.warnings).toContain(
      "This request is very short, so most details will be Missing. Add the client's deliverables, deadline, or budget if you have them."
    );
    expect(hello.warnings).toContain(
      'No details were found. Check that the request describes what the client wants.'
    );
  });

  it('does not show the short-input warning on the three Round 1 samples', () => {
    for (const id of ['cafe', 'bakery', 'yoga']) {
      const sample = SAMPLE_REQUESTS.find((s) => s.id === id);
      const result = analyzeRequest(sample.text);
      expect(result.ok).toBe(true);
      expect(result.warnings).toEqual([]);
    }
  });

  it('treats HTML / script payloads as plain text without losing validation', () => {
    const xss = '<script>alert("xss")</script> Need a landing page ASAP.';
    const result = analyzeRequest(xss);
    expect(result.ok).toBe(true);
    expect(result.validation.downgradedCount).toBe(0);
    expect(result.items.some((i) => i.label === 'Confirmed' && i.quote === 'landing page')).toBe(true);
  });

  it('handles gibberish/symbol input without crashing or inventing Confirmed items', () => {
    const result = analyzeRequest('!!! ??? ### 12345 @@@');
    expect(result.ok).toBe(true);
    expect(result.items.filter((i) => i.label === 'Confirmed')).toHaveLength(0);
    expect(result.items.some((i) => i.label === 'Missing' && i.title.includes('Core deliverable'))).toBe(true);
  });

  it('does not mistake "colors" for currency "Rs." when checking missing budget', () => {
    const req = 'Can someone fix the navbar on mobile and tweak the colors a bit? Need this ASAP.';
    const result = analyzeRequest(req);
    expect(result.ok).toBe(true);
    expect(result.items.some((i) => i.label === 'Missing' && i.title.includes('Budget'))).toBe(true);
  });

  it('handles varied colloquial phrasing honestly (no fake Confirmations)', () => {
    const colloquial = 'Hey! Need help refreshing our online presence sometime before Diwali. Make it pop!';
    const result = analyzeRequest(colloquial);
    expect(result.ok).toBe(true);
    // Rules-based extractor may miss informal phrasing ("online presence", "before Diwali")
    // Verify it never fabricates a Confirmed item lacking an exact match.
    for (const item of result.items.filter((i) => i.label === 'Confirmed')) {
      expect(colloquial.includes(item.quote)).toBe(true);
    }
    expect(result.items.some((i) => i.label === 'Missing')).toBe(true);
  });
});
