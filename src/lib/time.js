export function relativePublishedLabel(rng = Math.random) {
  const minutes = 2 + Math.floor(rng() * 600);
  if (minutes < 60) return `Published ${minutes} minutes ago`;
  const hours = Math.round(minutes / 60);
  return `Published ${hours} hour${hours === 1 ? '' : 's'} ago`;
}

export function longDateLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
