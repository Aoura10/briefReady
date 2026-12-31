import { extractFromRequest } from './extract.js';
import { validateConfirmedQuotes } from './validate.js';
import {
  computeReadiness,
  generateDraftBrief,
  generateChecklist,
  generateClientQuestions,
  formatQuestionsForCopy,
} from './generate.js';

export const MAX_INPUT_LENGTH = 20000;
export const SHORT_INPUT_WORD_THRESHOLD = 15;

export function countWords(text) {
  const trimmed = typeof text === 'string' ? text.trim() : '';
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function analyzeRequest(rawText) {
  const sourceText = typeof rawText === 'string' ? rawText : '';
  const trimmed = sourceText.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: 'Paste a project request to review.',
    };
  }

  if (sourceText.length > MAX_INPUT_LENGTH) {
    return {
      ok: false,
      error: 'This request is over the 20,000-character limit. Shorten it or split it into separate requests.',
    };
  }

  const wordCount = countWords(sourceText);
  const warnings = [];
  if (wordCount < SHORT_INPUT_WORD_THRESHOLD) {
    warnings.push(
      "This request is very short, so most details will be Missing. Add the client's deliverables, deadline, or budget if you have them."
    );
  }

  const extracted = extractFromRequest(sourceText);
  const validated = validateConfirmedQuotes(extracted.items, sourceText);
  const readiness = computeReadiness(validated.items);
  const noDetailsFound = readiness.confirmed === 0 && readiness.unclear === 0;
  if (noDetailsFound) {
    warnings.push(
      'No details were found. Check that the request describes what the client wants.'
    );
  }

  const draftBrief = generateDraftBrief(validated.items);
  const checklist = generateChecklist(validated.items);
  const questions = generateClientQuestions(validated.items);

  return {
    ok: true,
    sourceText,
    wordCount,
    noDetailsFound,
    warnings,
    items: validated.items,
    vagueFlags: extracted.vagueFlags,
    validation: validated.report,
    readiness,
    draftBrief,
    checklist,
    questions,
  };
}

export {
  extractFromRequest,
  validateConfirmedQuotes,
  computeReadiness,
  generateDraftBrief,
  generateChecklist,
  generateClientQuestions,
  formatQuestionsForCopy,
};
