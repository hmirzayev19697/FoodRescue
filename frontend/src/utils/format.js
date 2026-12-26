export const APP_TIMEZONE = 'Asia/Baku';

// Backend money values are stored as integer qepik (100 qepik = 1.00 AZN).
export function formatAzn(qepik) {
  if (typeof qepik !== 'number' || !Number.isFinite(qepik)) {
    return '0.00 AZN';
  }
  return `${(qepik / 100).toFixed(2)} AZN`;
}

export function calculateDiscountPercent(originalPrice, price) {
  if (
    typeof originalPrice !== 'number' ||
    typeof price !== 'number' ||
    originalPrice <= 0 ||
    price >= originalPrice
  ) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatPickupWindow(startAt, endAt) {
  if (!startAt || !endAt) return 'No pickup window';
  const startDay = formatDate(startAt);
  const endDay = formatDate(endAt);
  if (startDay === endDay) {
    return `${startDay}, ${formatTime(startAt)} - ${formatTime(endAt)}`;
  }
  return `${formatDateTime(startAt)} - ${formatDateTime(endAt)}`;
}

export function isProviderUser(user) {
  return Boolean(user?.roles?.includes('provider'));
}

export function getUserDisplayName(user) {
  if (!user) return '';
  const businessName = user.attributes?.businessName;
  if (businessName) {
    return `${businessName} (${user.name})`;
  }
  return user.name || user.id;
}
