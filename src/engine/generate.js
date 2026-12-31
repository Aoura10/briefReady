// Generates the readiness score, editable draft brief (Confirmed-only facts),
// deliverables checklist ("To be confirmed" for unresolved items), and
// prioritised client question list.

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

export function computeReadiness(items) {
  const confirmed = items.filter((i) => i.label === 'Confirmed').length;
  const unclear = items.filter((i) => i.label === 'Unclear').length;
  const missing = items.filter((i) => i.label === 'Missing').length;
  const total = items.length;
  const percent = total > 0 ? Math.round((confirmed / total) * 100) : 0;

  return {
    confirmed,
    unclear,
    missing,
    total,
    percent,
    label: `${confirmed} of ${total} details confirmed`,
  };
}

function hasTimeOrTimezone(quote) {
  if (typeof quote !== 'string') return false;
  const hasTime = /\b\d{1,2}:\d{2}\b|\b(?:am|pm|noon|midnight)\b/i.test(quote);
  const hasTz = /\b(?:UTC|GMT|IST|EST|EDT|CST|CDT|MST|MDT|PST|PDT|CET|CEST|BST|AEST|JST)\b/i.test(quote);
  return hasTime && hasTz;
}

function formatConfirmedBullets(list) {
  if (list.length === 0) return '- To be confirmed';
  return list
    .map((i) => {
      const suffix =
        i.category === 'date' && !hasTimeOrTimezone(i.quote)
          ? ' — time and timezone: To be confirmed'
          : '';
      return `- ${i.title} (quote: "${i.quote}")${suffix}`;
    })
    .join('\n');
}

export function generateDraftBrief(items) {
  const confirmedBy = (cat) =>
    items.filter((i) => i.label === 'Confirmed' && i.category === cat);

  const doneMissing = items.some(
    (i) => i.label === 'Missing' && i.title.toLowerCase().includes('"done"')
  );

  const lines = [
    'DRAFT PROJECT BRIEF',
    'Status: Draft — review every field before sending to a client.',
    'Note: Only quote-backed Confirmed details are filled in; unresolved fields read "To be confirmed".',
    '',
    '1. Deliverables',
    formatConfirmedBullets(confirmedBy('deliverable')),
    '',
    '2. Features & Content',
    formatConfirmedBullets(confirmedBy('feature')),
    '',
    '3. Constraints, Budget & Context',
    formatConfirmedBullets(confirmedBy('constraint')),
    '',
    '4. Timeline & Dates',
    formatConfirmedBullets(confirmedBy('date')),
    '',
    '5. Responsibilities & Approvals',
    formatConfirmedBullets(confirmedBy('responsibility')),
    '',
    '6. Definition of Done',
    doneMissing
      ? '- To be confirmed'
      : '- Mentioned in source request — confirm exact acceptance wording before sign-off',
  ];

  return lines.join('\n');
}

export function generateChecklist(items) {
  const checklist = [];
  let seq = 1;
  const nextId = () => `chk-${seq++}`;

  const confirmedDeliv = items.filter(
    (i) => i.label === 'Confirmed' && i.category === 'deliverable'
  );
  const confirmedFeat = items.filter(
    (i) => i.label === 'Confirmed' && i.category === 'feature'
  );
  const confirmedDates = items.filter(
    (i) => i.label === 'Confirmed' && i.category === 'date'
  );
  const confirmedResp = items.filter(
    (i) => i.label === 'Confirmed' && i.category === 'responsibility'
  );

  if (confirmedDeliv.length > 0) {
    for (const d of confirmedDeliv) {
      checklist.push({
        id: nextId(),
        text: `Deliver: ${d.title}`,
        status: 'Confirmed',
        quote: d.quote,
        sourceItemId: d.id,
        done: false,
      });
    }
  } else {
    checklist.push({
      id: nextId(),
      text: 'Core deliverable: To be confirmed',
      status: 'To be confirmed',
      quote: null,
      sourceItemId: null,
      done: false,
    });
  }

  for (const f of confirmedFeat) {
    checklist.push({
      id: nextId(),
      text: `Include feature: ${f.title}`,
      status: 'Confirmed',
      quote: f.quote,
      sourceItemId: f.id,
      done: false,
    });
  }

  const unresolved = items.filter((i) => i.label !== 'Confirmed');
  for (const u of unresolved) {
    checklist.push({
      id: nextId(),
      text: `${u.title}: To be confirmed`,
      status: 'To be confirmed',
      quote: u.quote,
      sourceItemId: u.id,
      done: false,
    });
  }

  if (confirmedDates.length > 0) {
    for (const d of confirmedDates) {
      checklist.push({
        id: nextId(),
        text: `Confirm milestone date — ${d.title}`,
        status: 'Confirmed',
        quote: d.quote,
        sourceItemId: d.id,
        done: false,
      });
    }
  }

  if (confirmedResp.length > 0) {
    for (const r of confirmedResp) {
      checklist.push({
        id: nextId(),
        text: `Track responsibility — ${r.title}`,
        status: 'Confirmed',
        quote: r.quote,
        sourceItemId: r.id,
        done: false,
      });
    }
  }

  return checklist;
}

function questionForItem(item) {
  const lower = item.title.toLowerCase();

  if (item.label === 'Missing') {
    if (lower.includes('core deliverable')) {
      return {
        priority: 'High',
        text: 'What exact deliverable(s) should be built or handed over?',
      };
    }
    if (lower.includes('number of menu items')) {
      return {
        priority: 'High',
        text: 'Roughly how many menu items and categories should be included?',
      };
    }
    if (lower.includes('prices')) {
      return {
        priority: 'Medium',
        text: 'Should item prices, descriptions, or dietary labels be included?',
      };
    }
    if (lower.includes('number of pages')) {
      return {
        priority: 'High',
        text: 'How many pages should be included, and what is each page?',
      };
    }
    if (lower.includes('number of sections')) {
      return {
        priority: 'High',
        text: 'How many sections should the page include (for example hero, details, FAQ, contact)?',
      };
    }
    if (lower.includes('number of slides')) {
      return {
        priority: 'High',
        text: 'How many slides should the deck contain?',
      };
    }
    if (lower.includes('deadline')) {
      return {
        priority: 'High',
        text: 'What is the exact target delivery date (including time and timezone)?',
      };
    }
    if (lower.includes('budget')) {
      return {
        priority: 'High',
        text: 'What is the budget range, and are paid tools or hosting allowed?',
      };
    }
    if (lower.includes('photos')) {
      return {
        priority: 'High',
        text: 'Which specific photos should be used, who will send them, and when?',
      };
    }
    if (lower.includes('content and assets')) {
      return {
        priority: 'High',
        text: 'Who is responsible for providing final copy, images, and approvals?',
      };
    }
    if (lower.includes('"done"')) {
      return {
        priority: 'Medium',
        text: 'What defines "done" (handoff format, number of revisions, and who signs off)?',
      };
    }
    return {
      priority: 'Medium',
      text: `Could you clarify: ${item.title}?`,
    };
  }

  // Unclear items (quote-backed vague terms / relative dates)
  if (item.category === 'date' && item.quote) {
    return {
      priority: 'High',
      text: `You mentioned "${item.quote}" — what exact calendar date, time, and timezone do you need?`,
    };
  }
  if (item.quote && /usual\s+/i.test(item.quote)) {
    return {
      priority: 'High',
      text: `Which specific files or links should I use for "${item.quote}", and who will share them?`,
    };
  }
  if (item.quote) {
    return {
      priority: 'Medium',
      text: `What do you mean by "${item.quote}" — can you share 1–2 concrete examples or references?`,
    };
  }
  return {
    priority: 'Low',
    text: `Please clarify "${item.title}" so we avoid guesswork.`,
  };
}

export function generateClientQuestions(items) {
  const unresolved = items.filter((i) => i.label !== 'Confirmed');
  const seen = new Set();
  const questions = [];
  let seq = 1;

  for (const item of unresolved) {
    const q = questionForItem(item);
    const key = q.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    questions.push({
      id: `q-${seq++}`,
      priority: q.priority,
      text: q.text,
      sourceItemId: item.id,
      quote: item.quote,
    });
  }

  // For confirmed calendar dates that lack a time or timezone, ask the client to confirm both.
  const confirmedDatesWithoutTime = items.filter(
    (i) => i.label === 'Confirmed' && i.category === 'date' && !hasTimeOrTimezone(i.quote)
  );
  for (const dateItem of confirmedDatesWithoutTime) {
    const text = `For "${dateItem.quote}", what exact delivery time and timezone should we target?`;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    questions.push({
      id: `q-${seq++}`,
      priority: 'Medium',
      text,
      sourceItemId: dateItem.id,
      quote: dateItem.quote,
    });
  }

  questions.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  return questions;
}

export function formatQuestionsForCopy(questions) {
  if (!questions || questions.length === 0) return '';
  return [
    'Questions before starting:',
    ...questions.map((q, idx) => `${idx + 1}. [${q.priority}] ${q.text}`),
  ].join('\n');
}
