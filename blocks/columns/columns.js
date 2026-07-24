export default function decorate(block) {
  const rows = [...block.children];
  const cols = rows[0] ? [...rows[0].children] : [];
  block.classList.add(`columns-${cols.length}-cols`);

  // setup image columns
  rows.forEach((row) => {
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          // picture is only content in column
          picWrapper.classList.add('columns-img-col');
        }
      }
    });
  });

  // Detect variant from the emitted content shape, since the parser does not
  // tag variant classes. Three distinct WKND usages share the columns block:
  //  - featured : a single 2-cell row, one cell being an image column
  //  - aside    : a 2-cell row with a list in one cell and a blockquote in the other
  //  - steps    : repeating rows where the first cell is a short "number" label
  const hasImageCol = block.querySelector('.columns-img-col');
  const hasList = block.querySelector('ul, ol');
  const hasQuote = block.querySelector('blockquote');

  const looksLikeSteps = rows.length >= 2 && rows.every((row) => {
    const cells = [...row.children];
    if (cells.length < 2) return false;
    const first = cells[0];
    // number cell: short, no block-level media/heading, purely a label like "01"
    const text = first.textContent.trim();
    const isShort = text.length <= 4 && /\d/.test(text);
    const hasMedia = first.querySelector('picture, img, ul, ol, h1, h2, h3, h4');
    return isShort && !hasMedia;
  });

  if (hasList && hasQuote) {
    block.classList.add('columns-aside');
    rows.forEach((row) => {
      [...row.children].forEach((cell) => {
        if (cell.querySelector('ul, ol')) cell.classList.add('columns-aside-kit');
        if (cell.querySelector('blockquote')) cell.classList.add('columns-aside-quote');
      });
    });
  } else if (looksLikeSteps) {
    block.classList.add('columns-steps');
    rows.forEach((row) => {
      const cells = [...row.children];
      cells[0].classList.add('columns-step-number');
      if (cells[1]) cells[1].classList.add('columns-step-body');
    });
  } else if (hasImageCol) {
    block.classList.add('columns-featured');
    rows.forEach((row) => {
      [...row.children].forEach((cell) => {
        if (cell.classList.contains('columns-img-col')) return;
        cell.classList.add('columns-featured-body');
        let seenHeading = false;
        [...cell.children].forEach((child) => {
          if (/^H[1-6]$/.test(child.tagName)) {
            seenHeading = true;
            return;
          }
          if (child.tagName !== 'P') return;
          const onlyLink = child.children.length === 1
            && child.firstElementChild.tagName === 'A'
            && child.textContent.trim() === child.firstElementChild.textContent.trim();
          if (onlyLink) {
            child.classList.add('columns-featured-cta');
          } else if (!seenHeading) {
            // a plain paragraph that appears before the heading is the eyebrow/tag
            child.classList.add('columns-featured-eyebrow');
          } else {
            child.classList.add('columns-featured-text');
          }
        });
      });
    });
  }
}
