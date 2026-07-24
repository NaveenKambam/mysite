/*
 * Gallery Block
 * An images-only gallery. Each authored row holds one image.
 *
 * Layout ("In the Field" pattern): the first images form a responsive
 * 3-column grid; a trailing wide image spans the full width beneath the grid.
 * The source marked the wide image with a `gallery-img--wide` class that is
 * lost on import, so we infer it: the last image is treated as wide when the
 * gallery has more than three images, and a lone image is always wide.
 *
 * Variant: gallery (wide) — every image spans full width (used for
 * hero-style feature photos, e.g. about.html).
 */

export default function decorate(block) {
  const isWideVariant = block.classList.contains('wide');
  const grid = document.createElement('ul');
  grid.className = 'gallery-grid';

  // Collect rows that actually contain an image (skip stray empty rows that
  // the importer can leave behind, e.g. a lost wide-image marker cell).
  const items = [];
  [...block.children].forEach((row) => {
    const picture = row.querySelector('picture, img');
    if (!picture) return;
    const li = document.createElement('li');
    li.className = 'gallery-item';
    li.append(picture.closest('picture') || picture);
    items.push(li);
  });

  const total = items.length;
  items.forEach((li, i) => {
    const isLast = i === total - 1;
    // Wide when: the whole block is the wide variant, a single lone image,
    // or the trailing image of a grid-plus-wide layout (4+ images).
    if (isWideVariant || total === 1 || (isLast && total > 3)) {
      li.classList.add('gallery-item-wide');
    }
    grid.append(li);
  });

  block.textContent = '';
  block.append(grid);
}
