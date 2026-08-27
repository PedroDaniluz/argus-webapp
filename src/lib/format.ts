/**
 * Presentation-layer formatting. Nothing here changes stored values: the API
 * keeps SI units and UTC, and conversion happens at the edge, on display.
 */

/**
 * Coordinates always render with 7 decimals. That is the precision the device
 * transmits; truncating at 5 throws away about a metre on screen, which is the
 * same order of magnitude as the error we are trying to observe.
 */
const COORD_DECIMALS = 7;

export function formatCoord(value: number): string {
  return value.toFixed(COORD_DECIMALS);
}

export function formatCoordPair(lat: number, lon: number): string {
  return `${formatCoord(lat)}, ${formatCoord(lon)}`;
}

/** Stored in m/s, read in km/h. */
export function formatSpeed(speedMps: number | null): string | null {
  if (speedMps === null || !Number.isFinite(speedMps)) return null;
  return `${(speedMps * 3.6).toFixed(1)} km/h`;
}

const CARDINALS = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"] as const;

export function cardinal(courseDeg: number): string {
  const index = Math.round((((courseDeg % 360) + 360) % 360) / 45) % 8;
  return CARDINALS[index];
}

/** A bare number is hard to read at a glance, so the cardinal comes along. */
export function formatCourse(courseDeg: number | null): string | null {
  if (courseDeg === null || !Number.isFinite(courseDeg)) return null;
  return `${Math.round(courseDeg)}° ${cardinal(courseDeg)}`;
}

/*
 * Componentes explicitos em vez de `dateStyle`/`timeStyle`: o Intl proibe
 * combinar os atalhos com opcoes individuais, e `timeZoneName` e uma delas.
 * Juntar os dois joga um TypeError na avaliacao do modulo.
 */
const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZoneName: "short",
});

const utcFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "UTC",
});

/** Local time with an explicit zone. The UTC reading goes in the tooltip. */
export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

export function formatUtc(iso: string): string {
  return `${utcFormat.format(new Date(iso))} UTC`;
}

/**
 * Age of a sample. This is the single most important number on the dashboard:
 * without it a stopped tractor and an offline device look identical.
 */
export function formatAge(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return `há ${seconds} s`;
  if (seconds < 3600) return `há ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `há ${Math.floor(seconds / 3600)} h`;
  return `há ${Math.floor(seconds / 86400)} d`;
}

export function ageInSeconds(iso: string, now: number = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 1000));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${minutes % 60} min`;
}

const EARTH_RADIUS_M = 6_371_000;

/** Haversine. Good enough at the distances a ground vehicle covers. */
export function distanceMeters(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

/** Value that is absent rather than zero. Zero is a reading; absent is not. */
export const EMPTY = "—";
