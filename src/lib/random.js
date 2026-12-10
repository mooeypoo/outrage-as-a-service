export function randomItem(list, rng = Math.random) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const index = Math.floor(rng() * list.length);
  return list[index];
}

export function randomKeyFromObject(obj, rng = Math.random) {
  if (!obj) return null;
  const keys = Object.keys(obj);
  return randomItem(keys, rng);
}
