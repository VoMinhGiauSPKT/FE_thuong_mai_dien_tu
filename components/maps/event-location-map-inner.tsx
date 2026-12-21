'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { EVENT_PIN_ICON } from '@/components/maps/leaflet-marker';
import { cn } from 'cn';

export interface EventLocationMapProps {
  latitude: number;
  longitude: number;
  venueName?: string;
  address?: string;
  className?: string;
  zoom?: number;
}

export function EventLocationMapInner({
  latitude,
  longitude,
  venueName,
  address,
  className,
  zoom = 15,
}: EventLocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.setView([latitude, longitude], zoom, { animate: false });

    if (!markerRef.current) {
      markerRef.current = L.marker([latitude, longitude], {
        icon: EVENT_PIN_ICON,
      }).addTo(map);
    } else {
      markerRef.current.setLatLng([latitude, longitude]);
    }

    if (venueName || address) {
      const popupContent = document.createElement('div');
      popupContent.className = 'space-y-0.5 text-xs';

      if (venueName) {
        const titleEl = document.createElement('p');
        titleEl.className = 'font-semibold';
        titleEl.textContent = venueName;
        popupContent.appendChild(titleEl);
      }

      if (address) {
        const addressEl = document.createElement('p');
        addressEl.className = 'text-muted-foreground';
        addressEl.textContent = address;
        popupContent.appendChild(addressEl);
      }

      markerRef.current.bindPopup(popupContent);
    } else {
      markerRef.current.unbindPopup();
    }
  }, [latitude, longitude, zoom, venueName, address]);

  return (
    <div
      className={cn(
        'relative z-0 h-64 w-full overflow-hidden rounded-lg border border-border',
        className,
      )}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
