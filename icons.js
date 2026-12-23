const paths = {
  sparkles: '<path d="M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2Zm8 12v6m-3-3h6"/>',
  'map-pin': '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.3" fill="#171721"/><circle cx="15" cy="17" r="2.3" fill="#171721"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-up': '<path d="m6 15 6-6 6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  moon: '<path d="M20.9 14.2A8.5 8.5 0 0 1 9.8 3.1a9 9 0 1 0 11.1 11.1Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
  planet: '<circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="11" ry="3.3" transform="rotate(-28 12 12)"/>',
  star: '<path d="m12 3 2.8 5.9 6.5.9-4.7 4.6 1.1 6.5-5.7-3.1-5.7 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 3Z"/>',
  constellation: '<path d="m5 17 6-5 3-7 5 9"/><circle cx="5" cy="17" r="1.8" fill="#171721"/><circle cx="11" cy="12" r="1.8" fill="#171721"/><circle cx="14" cy="5" r="1.8" fill="#171721"/><circle cx="19" cy="14" r="1.8" fill="#171721"/>',
  route: '<path d="M6 17h9.5a3 3 0 1 0 0-6h-7a3 3 0 0 1 0-6H18"/><circle cx="4" cy="17" r="2"/><circle cx="20" cy="5" r="2"/>',
  'arrow-up-right': '<path d="M6 18 18 6M8 6h10v10"/>',
  flag: '<path d="M5 21V4m0 1c4-5 8 4 14 0v10c-6 4-10-5-14 0"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  'compass-needle': '<path d="m12 3 5 16-5-3-5 3 5-16Z"/><path fill="currentColor" stroke="none" d="m12 3 0 13-5 3Z"/>',
  plus: '<path d="M5 12h14m-7-7v14"/>',
  minus: '<path d="M5 12h14"/>',
  locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  chart: '<path d="M4 4v16h16M7 15l4-5 4 2 5-6"/>',
  play: '<path d="m8 5 12 7-12 7Z" fill="currentColor"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  rewind: '<path d="M5 5v14m14-14L8 12l11 7Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
};

for (const node of document.querySelectorAll('[data-icon]')) {
  node.innerHTML = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + paths[node.dataset.icon] + '</svg>';
}
