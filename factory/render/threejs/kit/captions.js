// Coordinates on the native portrait canvas. Leave room for the Reel controls.
export function mountCaptions(cues, rtl = false, style = 'box', theme = 'legacy') {
  const brand = theme === 'wissenssnack';
  const highlight = brand ? '#FFCE00' : '#FFD23F';
  const outline = brand ? '#111111' : '#090e1a';
  const isPop = style === 'pop' || style === 'karaoke';
  const isKaraoke = style === 'karaoke';
  const caption = document.createElement('div');
  caption.dir = rtl ? 'rtl' : 'ltr';
  caption.style.cssText = isPop ? [
    'position:fixed', 'z-index:9999', 'left:72px', 'bottom:355px',
    'width:936px', 'text-align:center', 'pointer-events:none',
    `font:900 ${isKaraoke ? 74 : 70}px/1.12 "Segoe UI",Arial,sans-serif`, 'text-wrap:balance',
    'color:#ffffff', `-webkit-text-stroke:15px ${outline}`, 'paint-order:stroke fill',
    'filter:drop-shadow(0 6px 10px rgba(0,0,0,0.65))'
  ].join(';') : [
    'position:fixed', 'z-index:9999', 'left:72px', 'bottom:370px',
    'width:844px', 'text-align:center', 'pointer-events:none',
    'font:700 54px/1.24 "Segoe UI",Arial,sans-serif', 'text-wrap:balance',
    'color:white', 'text-shadow:0 2px 4px #000'
  ].join(';');
  const label = document.createElement('span');
  label.style.cssText = isPop
    ? 'display:inline-block;max-width:100%;box-sizing:border-box;padding:6px 14px;transition:none'
    : 'display:inline-block;max-width:100%;box-sizing:border-box;padding:13px 26px 17px;background:rgba(9,16,26,.89);border-radius:24px';
  caption.append(label);
  document.body.append(caption);

  const renderRichText = (text) => {
    if (!isPop) {
      label.textContent = text;
      return;
    }
    const clean = isKaraoke ? text.toUpperCase() : text;
    if (!clean.includes('*')) {
      label.textContent = clean;
      return;
    }
    label.replaceChildren();
    const parts = clean.split(/(\*[^*]+\*)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        const hi = document.createElement('span');
        hi.style.color = highlight;
        hi.textContent = part.slice(1, -1);
        label.append(hi);
      } else {
        label.append(document.createTextNode(part));
      }
    }
  };

  for (const [, , text] of cues) {
    renderRichText(text);
    if (label.scrollWidth > label.clientWidth || label.offsetHeight > (isPop ? 200 : 166)) {
      throw new Error('Shorten caption to two lines: ' + text);
    }
  }
  return time => {
    const active = cues.find(([a, b]) => a <= time && time < b);
    caption.hidden = !active;
    if (active) renderRichText(active[2]);
    else label.textContent = '';
    if (isPop && active) {
      const age = Math.min(1, Math.max(0, (time - active[0]) / 0.10));
      const popScale = 0.86 + 0.14 * (1 - Math.pow(1 - age, 3));
      label.style.transform = `scale(${popScale.toFixed(3)})`;
    }
  };
}
