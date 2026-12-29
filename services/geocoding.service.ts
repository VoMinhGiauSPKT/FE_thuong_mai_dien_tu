export interface GeocodedCoordinates {
  latitude: number;
  longitude: number;
}

export const geocodingService = {
  async lookupAddress(query: string): Promise<GeocodedCoordinates | null> {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      {
        headers: {
          Accept: 'application/json',
        },
      },
    );

    if (!res.ok) {
      throw new Error('Không thể kết nối dịch vụ tìm tọa độ');
    }

    const results = (await res.json()) as Array<{ lat: string; lon: string }>;
    if (!results.length) {
      return null;
    }

    return {
      latitude: Number(Number(results[0].lat).toFixed(6)),
      longitude: Number(Number(results[0].lon).toFixed(6)),
    };
  },
};
