'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { EVENT_PIN_ICON } from '@/components/maps/leaflet-marker';
import { DEFAULT_MAP_CENTER } from '@/lib/constants';
import { cn } from 'cn';

export interface EventLocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
  className?: string;
}

export function EventLocationPickerInner({
  latitude,
  longitude,
  onChange,
  className,
}: EventLocationPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const lastSelectedKeyRef = useRef<string | null>(null);
  const hasInitializedViewRef = useRef(false);

  const hasCoordinates =
    latitude !== null &&
    longitude !== null &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const nextLat = Number(e.latlng.lat.toFixed(6));
      const nextLng = Number(e.latlng.lng.toFixed(6));
      lastSelectedKeyRef.current = `${nextLat},${nextLng}`;
      onChangeRef.current(nextLat, nextLng);
    });

    mapRef.current = map;

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
      hasInitializedViewRef.current = false;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!hasCoordinates) {
      lastSelectedKeyRef.current = null;
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (!hasInitializedViewRef.current) {
        map.setView(DEFAULT_MAP_CENTER, 12, { animate: false });
        hasInitializedViewRef.current = true;
      }
      return;
    }

    const lat = latitude as number;
    const lng = longitude as number;
    const coordKey = `${lat},${lng}`;

    if (
      !hasInitializedViewRef.current ||
      lastSelectedKeyRef.current !== coordKey
    ) {
      const targetZoom = hasInitializedViewRef.current
        ? Math.max(map.getZoom(), 15)
        : 15;
      map.setView([lat, lng], targetZoom, { animate: false });
      hasInitializedViewRef.current = true;
      lastSelectedKeyRef.current = coordKey;
    }

    if (!markerRef.current) {
      const marker = L.marker([lat, lng], {
        icon: EVENT_PIN_ICON,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const nextLat = Number(pos.lat.toFixed(6));
        const nextLng = Number(pos.lng.toFixed(6));
        lastSelectedKeyRef.current = `${nextLat},${nextLng}`;
        onChangeRef.current(nextLat, nextLng);
      });

      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }
  }, [hasCoordinates, latitude, longitude]);

  return (
    <div
      className={cn(
        'relative z-0 h-72 w-full overflow-hidden rounded-lg border border-border',
        className,
      )}
    >
      <div ref={containerRef} className="h-full w-full cursor-crosshair" />
    </div>
  );
}
