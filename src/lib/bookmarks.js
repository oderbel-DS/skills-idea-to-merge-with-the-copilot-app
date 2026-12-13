const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SLUG_PATTERN = /^mona-[0-9A-Za-z]{4}$/;
const SLUG_SPACE = BASE62.length ** 4;

export function normalizeUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Enter a valid HTTP(S) URL.');
  }

  const input = value.trim();
  const scheme = input.match(/^([a-z][a-z\d+.-]*):/i);
  const hostAndPort = /^[^/?#]+:\d+(?:[/?#]|$)/.test(input);
  let candidate = input;

  if (input.startsWith('//')) {
    candidate = `https:${input}`;
  } else if (scheme && !hostAndPort) {
    if (!['http', 'https'].includes(scheme[1].toLowerCase())) {
      throw new TypeError('Only HTTP(S) URLs can be bookmarked.');
    }
  } else {
    candidate = `https://${input}`;
  }

  let url;
  try {
    url = new URL(candidate);
  } catch {
    throw new TypeError('Enter a valid HTTP(S) URL.');
  }

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new TypeError('Enter a valid HTTP(S) URL.');
  }

  return url.href;
}

export function loadBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (
        entry === null ||
        typeof entry !== 'object' ||
        Array.isArray(entry) ||
        typeof entry.url !== 'string' ||
        typeof entry.slug !== 'string' ||
        !SLUG_PATTERN.test(entry.slug)
      ) {
        return [];
      }

      try {
        return [{ url: normalizeUrl(entry.url), slug: entry.slug }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function generateSlug(random = Math.random, existingSlugs = []) {
  const usedSlugs = new Set(existingSlugs);

  for (let attempt = 0; attempt < 128; attempt += 1) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('The slug random source must return a value from 0 to less than 1.');
    }

    let remaining = Math.floor(value * SLUG_SPACE);
    let encoded = '';
    do {
      encoded = BASE62[remaining % BASE62.length] + encoded;
      remaining = Math.floor(remaining / BASE62.length);
    } while (remaining > 0);

    const slug = `mona-${encoded.padStart(4, '0')}`;
    if (!usedSlugs.has(slug)) return slug;
  }

  throw new Error('Could not generate an unused bookmark slug.');
}
