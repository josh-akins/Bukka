const RANDOM_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function getRandomCharacters(length) {
  const values = new Uint32Array(length);

  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(values);
    return Array.from(
      values,
      (value) => RANDOM_CHARACTERS[value % RANDOM_CHARACTERS.length],
    ).join("");
  }

  return Array.from(
    { length },
    () => RANDOM_CHARACTERS[Math.floor(Math.random() * RANDOM_CHARACTERS.length)],
  ).join("");
}
