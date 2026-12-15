// Waits until the preview server answers (used before Playwright runs).
const url = process.env.BASE_URL ?? 'http://preview:4173/drake-academy/';
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(url)).ok) process.exit(0);
  } catch {
    /* not up yet */
  }
  await new Promise((r) => setTimeout(r, 2000));
}
console.error(`preview server at ${url} did not start`);
process.exit(1);
