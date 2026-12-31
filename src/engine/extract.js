// Plain JavaScript rules-based extractor for BriefReady.
// Design rule: NEVER invent details. Every Confirmed or Unclear candidate
// carries an exact substring slice from sourceText and its character offsets.

export const CATEGORY_LABELS = {
  deliverable: 'Deliverable',
  feature: 'Feature',
  constraint: 'Constraint',
  date: 'Date',
  responsibility: 'Responsibility',
  vague: 'Vague term',
  scope: 'Scope detail',
};

const VAGUE_TERMS = [
  { pattern: /\bas soon as possible\b/gi, category: 'date', reason: 'Urgency phrase with no calendar date, time, or timezone.' },
  { pattern: /\bASAP\b/g, category: 'date', reason: 'Urgency term with no exact deadline.' },
  { pattern: /\basap\b/gi, category: 'date', reason: 'Urgency term with no exact deadline.' },
  { pattern: /\bquickly\b/gi, category: 'date', reason: 'Relative speed term with no concrete timeline.' },
  { pattern: /\bquick\b/gi, category: 'date', reason: 'Relative speed term with no concrete timeline.' },
  { pattern: /\bsoon\b/gi, category: 'date', reason: 'Relative timing with no exact delivery date.' },
  { pattern: /\burgently\b/gi, category: 'date', reason: 'Urgency word without a firm deadline.' },
  { pattern: /\burgent\b/gi, category: 'date', reason: 'Urgency word without a firm deadline.' },
  { pattern: /\bright away\b/gi, category: 'date', reason: 'Open-ended urgency without a date or milestone.' },
  { pattern: /\bimmediately\b/gi, category: 'date', reason: 'Open-ended urgency without a concrete start or due date.' },
  { pattern: /\bfast\b/gi, category: 'date', reason: 'Unmeasured speed expectation.' },
  { pattern: /\brush\b/gi, category: 'date', reason: 'Implies compressed timing without specifying dates or scope tradeoffs.' },
  { pattern: /\bmodern\b/gi, category: 'constraint', reason: 'Subjective style word; clients interpret "modern" differently.' },
  { pattern: /\bsimple\b/gi, category: 'constraint', reason: 'Subjective scope/style word; does not define what to leave out.' },
  { pattern: /\bclean(?:\s+look)?\b/gi, category: 'constraint', reason: 'Subjective visual description with no examples or guidelines.' },
  { pattern: /\bfresh\s+and\s+fun\b/gi, category: 'constraint', reason: 'Subjective tone description; needs visual references or brand cues.' },
  { pattern: /\bfresh\b/gi, category: 'constraint', reason: 'Subjective visual term with no concrete reference.' },
  { pattern: /\bfun\b/gi, category: 'constraint', reason: 'Subjective tone term with no examples.' },
  { pattern: /\bminimal(?:ist)?\b/gi, category: 'constraint', reason: 'Subjective visual term; specify what elements stay or go.' },
  { pattern: /\bsleek\b/gi, category: 'constraint', reason: 'Subjective visual term.' },
  { pattern: /\bprofessional\b/gi, category: 'constraint', reason: 'Subjective quality word without concrete references.' },
  { pattern: /\bpolished\b/gi, category: 'constraint', reason: 'Subjective quality bar.' },
  { pattern: /\buser[- ]friendly\b/gi, category: 'feature', reason: 'Subjective usability goal without measurable criteria.' },
  { pattern: /\beasy to use\b/gi, category: 'feature', reason: 'Subjective usability goal without user flows or targets.' },
  { pattern: /\bintuitive\b/gi, category: 'feature', reason: 'Subjective UX term without acceptance criteria.' },
  { pattern: /\bnice\b/gi, category: 'constraint', reason: 'Subjective adjective with no clear meaning.' },
  { pattern: /\bcool\b/gi, category: 'constraint', reason: 'Subjective adjective with no clear meaning.' },
  { pattern: /\bcatchy\b/gi, category: 'constraint', reason: 'Subjective creative direction.' },
  { pattern: /\bvibrant\b/gi, category: 'constraint', reason: 'Subjective color/tone direction.' },
  { pattern: /\bpremium\b/gi, category: 'constraint', reason: 'Subjective positioning word without examples.' },
  { pattern: /\bbasic\b/gi, category: 'feature', reason: 'Unclear scope floor — specify exact included features.' },
  { pattern: /\busual\s+(?:photos|images|assets|colors|colours|style|branding|logo|text|copy)\b/gi, category: 'constraint', reason: 'Refers to unspecified existing files or style; confirm exact assets and source.' },
  { pattern: /\blike\s+before\b/gi, category: 'constraint', reason: 'References prior work without attaching or naming it.' },
  { pattern: /\bsimilar\s+to\s+[^.,;!?]+/gi, category: 'constraint', reason: 'Reference comparison without specifying which traits to match.' },
  { pattern: /\b(?:a\s+few|some|several)\s+[a-z][a-z\s]{1,20}/gi, category: 'feature', reason: 'Unspecified quantity — confirm the exact count.' },
  { pattern: /\b(?:maybe|probably|roughly|around|approximately)\b/gi, category: 'constraint', reason: 'Tentative phrasing; confirm whether this is a firm requirement.' },
  { pattern: /\bwhatever\s+works\b/gi, category: 'responsibility', reason: 'Leaves an open decision without defining who approves it.' },
  { pattern: /\byou\s+decide\b/gi, category: 'responsibility', reason: 'Delegates a decision without confirming approval boundaries.' },
  { pattern: /\band\s+more\b/gi, category: 'feature', reason: 'Open-ended scope tail — list all included items explicitly.' },
  { pattern: /\betc\.?\b/gi, category: 'feature', reason: 'Open-ended list — clarify what else is in or out of scope.' },
  { pattern: /\bstuff\b|\bthings\b/gi, category: 'feature', reason: 'Generic placeholder word; clarify the specific items meant.' },
];

const DELIVERABLE_PATTERNS = [
  /\b(?:(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ]page\s+)?(?:menu|landing|home|homepage|about|contact|pricing|booking|product|checkout|signup|sign-up|login|faq)\s+page)\b/gi,
  /\b(?:(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ]page\s+)?(?:web\s*site|site|web\s+app|webapp|mobile\s+app|ios\s+app|android\s+app|app|application|store|online\s+shop|e-?commerce\s+site|shop|blog|portfolio|dashboard|admin\s+panel|portal|redesign|brand\s+kit|logo|brochure|flyer|poster|banner|pitch\s+deck|presentation|slide\s+deck|deck|newsletter|email\s+template|prototype|wireframe|mockups?|chrome\s+extension|browser\s+extension|plugin|chatbot|api|backend|frontend|database|script|automation|report|pdf|document|invoice\s+template|templates?|video|animation)\b/gi,
];

const FEATURE_PATTERNS = [
  /\bonline\s+booking(?:\s+form)?\b/gi,
  /\bbooking\s+(?:form|system|calendar)\b/gi,
  /\bcontact\s+(?:form|map|section)\b/gi,
  /\bshopping\s+cart\b|\bcart\b/gi,
  /\bpayment\s+(?:gateway|integration|processing|checkout)\b|\bpayments?\b/gi,
  /\buser\s+(?:login|accounts?|auth(?:entication)?|signup|sign-up|roles?|permissions?)\b/gi,
  /\b(?:search|filter(?:ing)?|sorting)\s+(?:bar|feature|functionality|by\s+[a-z]+)/gi,
  /\b(?:image|photo)\s+gallery\b|\bgallery\b/gi,
  /\bdark\s+mode\b/gi,
  /\bmultilingual\b|\bmulti[- ]language\b/gi,
  /\bnotifications?\b|\bemail\s+alerts?\b/gi,
  /\banalytics\b/gi,
  /\bseo\b/gi,
  /\bnewsletter\s+(?:signup|form|subscription)\b/gi,
  /\blive\s+chat\b/gi,
  /\b(?:file\s+)?uploads?\b|\bdownloads?\b/gi,
  /\bcsv\s+export\b|\bpdf\s+export\b|\bexport\s+to\s+[a-z]+/gi,
  /\border\s+tracking\b|\binventory\b|\bcoupons?\b|\bdiscounts?\b/gi,
  /\b(?:interactive\s+)?map\b/gi,
  /\bmobile[- ]responsive\b|\bresponsive\s+design\b/gi,
  /\b(?:pricing|prices?|menu\s+items?|testimonials?|reviews?|social\s+links?)\b/gi,
  /\b(?:calendar|scheduling|reminders?)\b/gi,
  /\b(?:with|including|that\s+(?:lets|allows|shows|displays|tracks|supports))\s+([^.,;!?]{3,60})/gi,
];

const EXPLICIT_DATE_PATTERNS = [
  /\b20\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])\b/g,
  /\b(?:0?[1-9]|[12]\d|3[01])[/-](?:0?[1-9]|1[0-2])[/-](?:20)?\d{2}\b/g,
  /\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+20\d{2})?\b/gi,
  /\b\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+20\d{2})?\b/gi,
];

const RELATIVE_DATE_PATTERNS = [
  /\b(?:by|before|ready\s+by|need\s+it\s+by|due)\s+(?:next|this)\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
  /\b(?:by|before|ready\s+by|need\s+it\s+by|due)\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|tonight|end\s+of\s+(?:the\s+)?(?:day|week|month))\b/gi,
  /\b(?:next|this)\s+(?:week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,
  /\bwithin\s+(?:\d+|a|one|two|three|four)\s+(?:hours?|days?|weeks?|months?)\b/gi,
  /\bin\s+(?:\d+|a|one|two|three|four)\s+(?:hours?|days?|weeks?|months?)\b/gi,
  /\bby\s+EOD\b|\bby\s+EOW\b|\bby\s+EOM\b/gi,
];

const CONSTRAINT_PATTERNS = [
  // Budgets
  /(?:budget\s+(?:is|of|around|under|max|up\s+to)?\s*)?(?:\$|₹|€|£|\b(?:USD|INR|Rs\.?|EUR|GBP)\s?)\s?\d[\d,]*(?:\.\d{1,2})?(?:\s*[kK])?/gi,
  /\b(?:under|max(?:imum)?|up\s+to|no\s+more\s+than)\s+\d[\d,]*(?:\s*(?:dollars?|rupees?|euros?|pounds?|pages?|sections?|items?|slides?|hours?|days?))\b/gi,
  // Explicit scope/page count constraints
  /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ](?:page|pages|section|sections|slide|slides|screen|screens|item|items)\b/gi,
  // Tech / platform constraints
  /\b(?:WordPress|Shopify|Webflow|Squarespace|Wix|React|Next\.?js|Vue|Angular|Tailwind(?:\s+CSS)?|Figma|Framer|Notion|Airtable|Firebase|Supabase|Stripe|Razorpay|iOS|Android|Windows|macOS|Linux|static\s+site|no-code|open[- ]source|browser-only|offline)\b/gi,
  // Negative / hard limits
  /\b(?:must\s+not|do\s+not|don't|cannot|can't|without|no\s+paid|no\s+backend|no\s+api|no\s+database|no\s+login|free\s+only|free\s+tools?)\b[^.,;!?]{0,40}/gi,
  // Audience / business target
  /\bfor\s+(?:our|my|the)\s+(?:cafe|bakery|studio|yoga\s+studio|dental\s+clinic|clinic|shop|store|agency|team|startup|business|restaurant|gym|school|brand|clients?|customers?|students?)\b/gi,
];

const RESPONSIBILITY_PATTERNS = [
  /\b(?:our|my|the)\s+(?:team|manager|clinic\s+manager|designer|writer|editor|developer|owner|client|staff|assistant|marketing\s+team)\s+will\s+(?:provide|send|supply|write|share|review|approve|handle|deliver|upload)[^.,;!?]{0,55}/gi,
  /\b(?:we|I|client|you)\s+(?:will|'ll)\s+(?:provide|send|supply|write|share|review|approve|handle|deliver|upload|manage|host|maintain)[^.,;!?]{0,55}/gi,
  /\b(?:copy|content|photos?|images?|logo|assets?|text|branding|hosting|domain)\s+(?:will\s+be\s+)?(?:provided|supplied|sent|handled|owned)\s+by\s+[^.,;!?]{2,35}/gi,
  /\bresponsible\s+for\s+[^.,;!?]{3,50}/gi,
  /\buse\s+our\s+(?:existing|own)\s+[^.,;!?]{2,30}/gi,
];

function findAll(text, regex) {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  const re = new RegExp(regex.source, flags);
  const results = [];
  let match;
  while ((match = re.exec(text)) !== null) {
    if (match[0].length === 0) {
      re.lastIndex += 1;
      continue;
    }
    const raw = match[0];
    const leadingTrim = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    results.push({
      quote: trimmed,
      startIndex: match.index + leadingTrim,
      endIndex: match.index + leadingTrim + trimmed.length,
    });
  }
  return results;
}

function overlaps(a, b) {
  return a.startIndex < b.endIndex && b.startIndex < a.endIndex;
}

function dedupeMatches(matches) {
  const sorted = [...matches].sort(
    (a, b) => a.startIndex - b.startIndex || b.endIndex - a.endIndex
  );
  const kept = [];
  for (const m of sorted) {
    const existing = kept.find((k) => overlaps(k, m));
    if (!existing) {
      kept.push(m);
    } else if (m.quote.length > existing.quote.length && m.startIndex <= existing.startIndex) {
      const idx = kept.indexOf(existing);
      kept[idx] = m;
    }
  }
  return kept;
}

function cleanLabelText(raw) {
  return raw.replace(/^[,.\s]+|[,.\s]+$/g, '');
}

function normalizeForCheck(text) {
  return text.toLowerCase();
}

export function extractFromRequest(rawText) {
  const sourceText = typeof rawText === 'string' ? rawText : '';
  const items = [];
  const vagueFlags = [];
  let seq = 1;

  const nextId = (prefix) => `${prefix}-${seq++}`;

  // 1. Deliverables (Confirmed candidates backed by exact match)
  const delivRaw = DELIVERABLE_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const delivMatches = dedupeMatches(delivRaw);
  for (const m of delivMatches) {
    items.push({
      id: nextId('del'),
      category: 'deliverable',
      label: 'Confirmed',
      title: cleanLabelText(m.quote),
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'Explicitly requested deliverable.',
    });
  }

  // 2. Features (skip exact spans already captured as deliverables)
  const featRaw = FEATURE_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const featMatches = dedupeMatches(featRaw).filter(
    (m) => !delivMatches.some((d) => overlaps(d, m) && m.quote.length <= d.quote.length)
  );
  for (const m of featMatches) {
    // Avoid turning vague phrases like "with whatever works" into Confirmed features
    const lower = m.quote.toLowerCase();
    if (/\b(?:fresh|fun|modern|simple|clean|usual|whatever|etc|stuff|things|soon|quickly|asap)\b/.test(lower)) {
      continue;
    }
    items.push({
      id: nextId('feat'),
      category: 'feature',
      label: 'Confirmed',
      title: cleanLabelText(m.quote),
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'Explicitly mentioned feature or content element.',
    });
  }

  // 3. Explicit calendar dates (Confirmed) vs. relative dates (Unclear)
  const explicitDateRaw = EXPLICIT_DATE_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const explicitDateMatches = dedupeMatches(explicitDateRaw);
  for (const m of explicitDateMatches) {
    items.push({
      id: nextId('date'),
      category: 'date',
      label: 'Confirmed',
      title: `Deadline: ${m.quote}`,
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'Explicit calendar date stated in request.',
    });
  }

  const relativeDateRaw = RELATIVE_DATE_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const relativeDateMatches = dedupeMatches(relativeDateRaw).filter(
    (m) => !explicitDateMatches.some((d) => overlaps(d, m))
  );
  for (const m of relativeDateMatches) {
    items.push({
      id: nextId('date-u'),
      category: 'date',
      label: 'Unclear',
      title: `Unresolved timeline: "${m.quote}"`,
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'Relative or weekday-only deadline — confirm the exact calendar date, time, and timezone.',
    });
    vagueFlags.push({
      id: nextId('vague'),
      term: m.quote,
      category: 'date',
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'No exact calendar date, time, or timezone specified.',
    });
  }

  // 4. Constraints (budget, tech/platform, explicit counts, negative rules, business context)
  const consRaw = CONSTRAINT_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const consMatches = dedupeMatches(consRaw).filter(
    (m) => !delivMatches.some((d) => d.startIndex === m.startIndex && d.endIndex === m.endIndex)
  );
  for (const m of consMatches) {
    const isBudget = /(?:\$|USD|₹|INR|Rs\.?|EUR|€|GBP|£|budget)/i.test(m.quote);
    const isContext = /^for\s+(?:our|my|the)\s+/i.test(m.quote);
    const isCount = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten)[- ](?:page|pages|section|sections|slide|slides|screen|screens|item|items)\b/i.test(m.quote);
    let title = m.quote;
    let reason = 'Explicit constraint stated in the request.';
    if (isBudget) {
      title = `Budget: ${m.quote.replace(/^budget\s+(?:is|of)\s+/i, '')}`;
      reason = 'Budget figure explicitly stated (still confirm tax/currency/scope boundaries if needed).';
    } else if (isContext) {
      title = `Target context: ${m.quote}`;
      reason = 'Identifies who or what business the deliverable is for.';
    } else if (isCount) {
      title = `Scope count: ${m.quote}`;
      reason = 'Explicit quantity/size stated in the request.';
    }
    items.push({
      id: nextId('cons'),
      category: 'constraint',
      label: 'Confirmed',
      title: cleanLabelText(title),
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason,
    });
  }

  // 5. Responsibilities (explicit owner / action stated)
  const respRaw = RESPONSIBILITY_PATTERNS.flatMap((re) => findAll(sourceText, re));
  const respMatches = dedupeMatches(respRaw);
  for (const m of respMatches) {
    items.push({
      id: nextId('resp'),
      category: 'responsibility',
      label: 'Confirmed',
      title: cleanLabelText(m.quote),
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: 'Explicitly assigns ownership or responsibility.',
    });
  }

  // 6. Vague terms → Unclear items (deduped against already-captured relative dates & overlapping vague spans)
  const rawVague = [];
  for (const entry of VAGUE_TERMS) {
    const matches = findAll(sourceText, entry.pattern);
    for (const m of matches) {
      rawVague.push({
        ...m,
        category: entry.category,
        reason: entry.reason,
      });
    }
  }
  const dedupedVague = dedupeMatches(rawVague).filter(
    (m) => !relativeDateMatches.some((d) => overlaps(d, m))
  );
  for (const m of dedupedVague) {
    vagueFlags.push({
      id: nextId('vague'),
      term: m.quote,
      category: m.category,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: m.reason,
    });
    items.push({
      id: nextId('unc'),
      category: m.category,
      label: 'Unclear',
      title: `Clarify "${m.quote}"`,
      quote: m.quote,
      startIndex: m.startIndex,
      endIndex: m.endIndex,
      reason: m.reason,
    });
  }

  // 7. Missing critical decisions (only added when absent from the request)
  const lower = normalizeForCheck(sourceText);

  // 7a. No deliverable detected
  if (delivMatches.length === 0) {
    items.push({
      id: nextId('miss'),
      category: 'deliverable',
      label: 'Missing',
      title: 'Core deliverable not specified',
      quote: null,
      startIndex: null,
      endIndex: null,
      reason: 'The request does not clearly name what is being built or delivered.',
    });
  }

  // 7b. Scope size / count for pages, websites, menus, decks
  const hasExplicitCount =
    /\b\d+\s*[- ]?\s*(?:pages?|sections?|slides?|screens?|items?|products?|posts?)\b/i.test(sourceText) ||
    /\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\s*[- ]?\s*(?:pages?|sections?|slides?|screens?|items?|products?|posts?)\b/i.test(sourceText);

  if (!hasExplicitCount && delivMatches.length > 0) {
    if (/\bmenu\s+page\b|\bmenu\b/i.test(lower)) {
      items.push({
        id: nextId('miss'),
        category: 'feature',
        label: 'Missing',
        title: 'Number of menu items',
        quote: null,
        startIndex: null,
        endIndex: null,
        reason: 'Does not specify how many menu items or categories need to be included.',
      });
      if (!/\bpric(?:e|es|ing)\b/i.test(lower)) {
        items.push({
          id: nextId('miss'),
          category: 'feature',
          label: 'Missing',
          title: 'Whether prices are included',
          quote: null,
          startIndex: null,
          endIndex: null,
          reason: 'Does not say whether item prices, descriptions, or dietary tags should appear.',
        });
      }
    } else if (/\blanding\s+page\b/i.test(lower)) {
      items.push({
        id: nextId('miss'),
        category: 'feature',
        label: 'Missing',
        title: 'Number of sections',
        quote: null,
        startIndex: null,
        endIndex: null,
        reason: 'Does not say how many sections the landing page needs (e.g., hero, schedule, pricing, contact).',
      });
    } else if (/\bweb\s*site\b|\bsite\b/i.test(lower)) {
      items.push({
        id: nextId('miss'),
        category: 'feature',
        label: 'Missing',
        title: 'Number of pages',
        quote: null,
        startIndex: null,
        endIndex: null,
        reason: 'Does not specify how many pages or templates are included.',
      });
    } else if (/\b(?:pitch\s+)?deck\b|\bpresentation\b|\bslides?\b/i.test(lower)) {
      items.push({
        id: nextId('miss'),
        category: 'feature',
        label: 'Missing',
        title: 'Number of slides',
        quote: null,
        startIndex: null,
        endIndex: null,
        reason: 'Does not specify slide count or target length.',
      });
    }
  }

  // 7c. Missing exact date
  if (explicitDateMatches.length === 0 && relativeDateMatches.length === 0 && !vagueFlags.some((v) => v.category === 'date')) {
    items.push({
      id: nextId('miss'),
      category: 'date',
      label: 'Missing',
      title: 'Target deadline',
      quote: null,
      startIndex: null,
      endIndex: null,
      reason: 'No delivery date, milestone, or timezone is mentioned.',
    });
  }

  // 7d. Missing budget
  const hasBudget = /(?:\$|₹|€|£|\b(?:USD|INR|Rs\.?|EUR|GBP|budget|free)\b)/i.test(sourceText);
  if (!hasBudget) {
    items.push({
      id: nextId('miss'),
      category: 'constraint',
      label: 'Missing',
      title: 'Budget or cost limit',
      quote: null,
      startIndex: null,
      endIndex: null,
      reason: 'No budget, price range, or paid-tool limit is specified.',
    });
  }

  // 7e. Missing content / asset ownership
  if (respMatches.length === 0) {
    const mentionsPhotos = /\b(?:photos?|images?|pictures?)\b/i.test(lower);
    items.push({
      id: nextId('miss'),
      category: 'responsibility',
      label: 'Missing',
      title: mentionsPhotos ? 'Which photos to use and who supplies them' : 'Who provides content and assets',
      quote: null,
      startIndex: null,
      endIndex: null,
      reason: 'Does not confirm who writes the copy, sends final files/photos, or signs off on drafts.',
    });
  }

  // 7f. Missing definition of "done" / acceptance criteria
  const hasDone = /\b(?:done\s+means|definition\s+of\s+done|accepted\s+when|acceptance\s+criteria|success\s+criteria|ready\s+when|launch\s+checklist|handoff|deliverables?\s+include)\b/i.test(lower);
  if (!hasDone) {
    items.push({
      id: nextId('miss'),
      category: 'constraint',
      label: 'Missing',
      title: 'What "done" means',
      quote: null,
      startIndex: null,
      endIndex: null,
      reason: 'Does not define handoff format, revision limits, or final approval criteria.',
    });
  }

  // Sort vague flags in appearance order
  vagueFlags.sort((a, b) => a.startIndex - b.startIndex);

  return {
    sourceText,
    items,
    vagueFlags,
  };
}
