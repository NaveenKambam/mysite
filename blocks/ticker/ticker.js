/*
 * Ticker Block
 * A full-bleed, continuously scrolling horizontal marquee of short category
 * words separated by middot (·) accent separators. The authored content is a
 * simple list of words; this block lays them out in a single flex track with
 * separators between words, then duplicates the whole run so the CSS
 * translateX(-50%) animation loops seamlessly. Respects prefers-reduced-motion
 * (the CSS pauses the animation, keeping the content readable).
 */

export default function decorate(block) {
  // Collect the words from whatever the author provided. The block table
  // renders one word per row (each a cell div/paragraph); older authoring may
  // use list items or a single separated line. Try each in turn.
  let words = [...block.querySelectorAll(':scope > div')]
    .map((row) => row.textContent.trim())
    .filter(Boolean);
  if (words.length === 0) {
    words = [...block.querySelectorAll('li')].map((li) => li.textContent.trim());
  }
  if (words.length === 0) {
    const text = block.textContent.trim();
    words = text.split(/[,·|\n]/).map((w) => w.trim());
  }
  words = words.filter(Boolean);

  block.textContent = '';

  // Build a single run: word, separator, word, separator, ... ending with a
  // trailing separator so the seam between the two duplicated runs matches the
  // internal word-to-word spacing exactly.
  const buildRun = (hidden) => {
    const frag = document.createDocumentFragment();
    words.forEach((word) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'ticker-word';
      wordSpan.textContent = word;
      if (hidden) wordSpan.setAttribute('aria-hidden', 'true');
      frag.append(wordSpan);

      const sep = document.createElement('span');
      sep.className = 'ticker-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '·';
      frag.append(sep);
    });
    return frag;
  };

  const track = document.createElement('div');
  track.className = 'ticker-track';
  // First run is the accessible one; the duplicate is hidden from AT.
  track.append(buildRun(false));
  track.append(buildRun(true));

  block.append(track);
}
