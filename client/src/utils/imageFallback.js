const CATEGORY_LABELS = {
  'jaket-outerwear': 'Jaket & Outerwear',
  'kaos-vintage': 'Kaos Vintage',
  'hoodie-crewneck': 'Hoodie & Crewneck',
  'denim-celana': 'Denim & Celana',
  sneakers: 'Sneakers Preloved',
  'tas-ransel': 'Tas & Ransel',
  aksesori: 'Aksesori',
  'brand-mewah': 'Brand Mewah',
};

export const createWarmPlaceholder = (label = 'Koleksi LemariOri') => {
  const cleanLabel = String(CATEGORY_LABELS[label] || label || 'LemariOri Original')
    .replace(/[<>&"]/g, '')
    .slice(0, 28);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FAF5F3"/>
        <stop offset="100%" stop-color="#F0DDD7"/>
      </linearGradient>
    </defs>
    <rect width="640" height="640" fill="url(#bg)"/>
    <circle cx="320" cy="260" r="90" fill="#F6ECE8" stroke="#C8A094" stroke-width="2"/>
    <path d="M292 248 C292 232, 348 232, 348 248 C348 260, 320 264, 320 276 M270 306 L320 276 L370 306 Z" fill="none" stroke="#A97E72" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="320" y="395" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="600" fill="#3E2D27">LemariOri</text>
    <text x="320" y="430" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#756863">${cleanLabel}</text>
    <text x="320" y="458" text-anchor="middle" font-family="sans-serif" font-size="12" letter-spacing="2" fill="#A97E72">VERIFIED PRELOVED</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const handleImageFallback = (event, label = 'LemariOri') => {
  const target = event.currentTarget;
  if (target.dataset.fallbackApplied === 'true') return;
  target.dataset.fallbackApplied = 'true';
  target.src = createWarmPlaceholder(label);
};
