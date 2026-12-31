// Automated quote-backing validation step.
// Guarantees that NO item stays labelled "Confirmed" unless its quote is a
// non-empty exact substring present in the original pasted request text.

export function validateConfirmedQuotes(items, sourceText) {
  const text = typeof sourceText === 'string' ? sourceText : '';
  const downgradedIds = [];
  let confirmedPassed = 0;
  let invalidUnclearQuotes = 0;

  const validatedItems = items.map((item) => {
    const hasQuote = typeof item.quote === 'string' && item.quote.trim().length > 0;

    if (item.label === 'Confirmed') {
      if (!hasQuote) {
        downgradedIds.push(item.id);
        return {
          ...item,
          label: 'Missing',
          originalLabel: 'Confirmed',
          downgraded: true,
          quote: null,
          startIndex: null,
          endIndex: null,
          validationNote: 'Downgraded automatically: no source quote provided for a Confirmed claim.',
        };
      }

      // Check exact offset match first; otherwise verify literal substring match.
      let startIndex = null;
      let endIndex = null;
      if (
        typeof item.startIndex === 'number' &&
        typeof item.endIndex === 'number' &&
        item.startIndex >= 0 &&
        item.endIndex <= text.length &&
        text.slice(item.startIndex, item.endIndex) === item.quote
      ) {
        startIndex = item.startIndex;
        endIndex = item.endIndex;
      } else {
        const idx = text.indexOf(item.quote);
        if (idx !== -1) {
          startIndex = idx;
          endIndex = idx + item.quote.length;
        }
      }

      if (startIndex === null) {
        downgradedIds.push(item.id);
        return {
          ...item,
          label: 'Unclear',
          originalLabel: 'Confirmed',
          downgraded: true,
          quote: null,
          startIndex: null,
          endIndex: null,
          validationNote: 'Downgraded automatically: cited phrase was not found verbatim in the source request.',
        };
      }

      confirmedPassed += 1;
      return {
        ...item,
        startIndex,
        endIndex,
        downgraded: false,
        quoteVerified: true,
      };
    }

    if (item.label === 'Unclear' && hasQuote) {
      let startIndex = null;
      let endIndex = null;
      if (
        typeof item.startIndex === 'number' &&
        typeof item.endIndex === 'number' &&
        text.slice(item.startIndex, item.endIndex) === item.quote
      ) {
        startIndex = item.startIndex;
        endIndex = item.endIndex;
      } else {
        const idx = text.indexOf(item.quote);
        if (idx !== -1) {
          startIndex = idx;
          endIndex = idx + item.quote.length;
        }
      }

      if (startIndex === null) {
        invalidUnclearQuotes += 1;
        return {
          ...item,
          quote: null,
          startIndex: null,
          endIndex: null,
          quoteVerified: false,
          validationNote: 'Cited phrase removed: not found verbatim in the source request.',
        };
      }

      return {
        ...item,
        startIndex,
        endIndex,
        quoteVerified: true,
      };
    }

    return {
      ...item,
      quoteVerified: item.label === 'Missing' ? null : false,
    };
  });

  return {
    items: validatedItems,
    report: {
      totalChecked: items.filter((i) => i.label === 'Confirmed').length,
      confirmedPassed,
      downgradedCount: downgradedIds.length,
      downgradedIds,
      invalidUnclearQuotes,
    },
  };
}
