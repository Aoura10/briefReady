export async function copyToClipboard(text) {
  if (!text) {
    return {
      ok: false,
      error: 'Could not copy. Select the text and copy it manually.',
    };
  }

  // Modern Clipboard API (works on https and localhost)
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    } catch {
      // Fall through to legacy execCommand fallback
    }
  }

  // Fallback for restricted contexts / non-HTTPS previews
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.left = '-9999px';
    el.style.top = '0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    if (ok) return { ok: true };
    return {
      ok: false,
      error: 'Could not copy. Select the text and copy it manually.',
    };
  } catch {
    return {
      ok: false,
      error: 'Could not copy. Select the text and copy it manually.',
    };
  }
}
