import L from 'leaflet';

/** Inline SVG pin icon avoids broken marker image paths under Next.js bundling. */
export const EVENT_PIN_ICON = L.divIcon({
  className: 'custom-leaflet-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;">
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#FF5722" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.35));">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
      <circle cx="12" cy="10" r="3" fill="#ffffff" stroke="none"/>
    </svg>
  </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 29],
  popupAnchor: [0, -28],
});

