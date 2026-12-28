import { APP_TIMEZONE } from './format';

// Baku has no daylight saving, so the offset is always +04:00.
const BAKU_OFFSET = '+04:00';

export function toInputValue(isoString) {
  if (!isoString) return '';
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: APP_TIMEZONE,
    dateStyle: 'short',
    timeStyle: 'short',
  })
    .format(new Date(isoString))
    .replace(' ', 'T');
}

export function toIsoString(inputValue) {
  const date = new Date(`${inputValue}:00${BAKU_OFFSET}`);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}
