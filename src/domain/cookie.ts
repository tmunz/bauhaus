import { Combination, fromKey, toKey } from './combination';

const COOKIE_NAME = 'bauhaus_combination';
const ONE_YEAR = 60 * 60 * 24 * 365;

export function readSubmittedCombination(): Combination | null {
  const entry = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE_NAME}=`));
  return entry ? fromKey(decodeURIComponent(entry.substring(COOKIE_NAME.length + 1))) : null;
}

export function storeSubmittedCombination(combination: Combination): void {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(toKey(combination))}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${secure}`;
}
