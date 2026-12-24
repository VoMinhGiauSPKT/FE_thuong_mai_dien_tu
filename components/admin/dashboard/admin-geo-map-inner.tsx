'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import { formatCurrencyVnd } from '@/lib/format';
import type { GeoCityMetric } from '@/types/dashboard';

export interface AdminGeoMapInnerProps {
  data: GeoCityMetric[];
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
}

const VIETNAM_CENTER: [number, number] = [15.9, 106.8];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function AdminGeoMapInner({
  data,
  selectedCity,
  onSelectCity,
}: AdminGeoMapInnerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectCityRef = useRef(onSelectCity);

  useEffect(() => {
    onSelectCityRef.current = onSelectCity;
  }, [onSelectCity]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView(VIETNAM_CENTER, 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      group.clearLayers();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

    for (const item of data) {
      const isSelected = selectedCity === item.city;
      const ratio = Math.sqrt(Math.max(item.revenue, 0) / maxRevenue);
      const radius = Math.round(10 + ratio * 18);

      const circle = L.circleMarker([item.latitude, item.longitude], {
        radius,
        color: isSelected ? '#C2410C' : '#4F46E5',
        weight: isSelected ? 3 : 2,
        fillColor: isSelected ? '#EA580C' : '#6366F1',
        fillOpacity: isSelected ? 0.82 : 0.55,
      });

      const tooltipHtml = `
        <div style="min-width:170px;font-size:12px;line-height:1.45">
          <div style="font-weight:700;color:#0F172A;margin-bottom:4px">${escapeHtml(item.city)}</div>
          <div style="display:flex;justify-content:space-between;gap:12px">
            <span style="color:#64748B">Doanh thu:</span>
            <strong style="color:#EA580C">${escapeHtml(formatCurrencyVnd(item.revenue))}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;gap:12px">
            <span style="color:#64748B">Đơn thành công:</span>
            <strong>${item.paidOrdersCount} / ${item.ordersCount}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;gap:12px">
            <span style="color:#64748B">Đơn hủy:</span>
            <strong style="color:#DC2626">${item.cancelledOrdersCount}</strong>
          </div>
          <div style="display:flex;justify-content:space-between;gap:12px">
            <span style="color:#64748B">Vé đã bán:</span>
            <strong>${item.ticketsSold}</strong>
          </div>
          <div style="margin-top:4px;font-size:11px;color:#4F46E5">Bấm để lọc chéo theo thành phố</div>
        </div>
      `;

      circle.bindTooltip(tooltipHtml, {
        direction: 'top',
        opacity: 0.98,
      });

      circle.on('click', () => {
        onSelectCityRef.current(isSelected ? null : item.city);
      });

      circle.addTo(group);
    }
  }, [data, selectedCity]);

  return (
    <div className="relative z-0 h-80 w-full overflow-hidden rounded-lg border border-border">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
