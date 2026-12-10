import { ref } from 'vue';

// An "edition" is the visual theme: the loud tabloid (default) or the
// po-faced broadsheet. It is stored per visitor, and carried in the URL as
// ?ed=broadsheet so a shared link opens in the edition it was shared from.

const STORAGE_KEY = 'edition';
export const EDITIONS = ['tabloid', 'broadsheet'];
export const DEFAULT_EDITION = 'tabloid';

export const edition = ref(DEFAULT_EDITION);

function isValid(id) {
  return EDITIONS.includes(id);
}

function apply(id) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-edition', id);
  }
}

function readStored() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function initEdition() {
  const fromUrl = new URLSearchParams(window.location.search).get('ed');
  const stored = readStored();
  // A link's edition wins for this visit but does not overwrite the visitor's own preference.
  const initial = isValid(fromUrl) ? fromUrl : isValid(stored) ? stored : DEFAULT_EDITION;
  edition.value = initial;
  apply(initial);
}

export function editionParam() {
  return edition.value === DEFAULT_EDITION ? null : edition.value;
}

export function setEdition(id) {
  if (!isValid(id)) return;
  edition.value = id;
  apply(id);
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignore storage errors (private mode, etc.)
  }

  const url = new URL(window.location.href);
  if (id === DEFAULT_EDITION) url.searchParams.delete('ed');
  else url.searchParams.set('ed', id);
  window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
}
