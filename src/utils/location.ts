export interface GpsResult {
  latitude: number;
  longitude: number;
  locationLabel: string;
  distanceMeters?: number;
}

export function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const clamped = Math.min(1, a);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped)));
}

export function captureDeviceGps(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GPS Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'GPS permission denied. Enable Location access in your browser to punch in/out within the gym geofence.'
            )
          );
          return;
        }
        reject(
          new Error(
            'Unable to read live GPS coordinates. Ensure Location services are turned on.'
          )
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  });
}

export async function capturePunchLocation(
  gymCoords = { lat: 28.495, lng: 77.0895 },
  openLocationAllowed = false
): Promise<GpsResult> {
  try {
    const { latitude, longitude } = await captureDeviceGps();
    const distanceMeters = haversineMeters(latitude, longitude, gymCoords.lat, gymCoords.lng);
    const label =
      distanceMeters <= 20
        ? `Mahabali Arena, Sector 18 (GPS • ${distanceMeters}m away)`
        : `Live GPS (${latitude.toFixed(5)}°N, ${longitude.toFixed(5)}°E • ${distanceMeters}m from Arena)`;
    return { latitude, longitude, locationLabel: label, distanceMeters };
  } catch (err) {
    if (openLocationAllowed) {
      return {
        latitude: 0,
        longitude: 0,
        locationLabel: 'Open Location Authorized (GPS Unavailable)',
      };
    }
    throw err;
  }
}
