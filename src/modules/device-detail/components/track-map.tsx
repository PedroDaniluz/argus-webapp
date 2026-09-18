"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Feature, FeatureCollection, MultiLineString } from "geojson";
import { setWorkerUrl } from "maplibre-gl";
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Source,
  type MapRef,
} from "react-map-gl/maplibre";

import type { LocationResponse } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

const MAP_STYLE =
  process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? "https://tiles.openfreemap.org/styles/liberty";
const MAX_TRACK_GAP_MS = 120_000;
const DEFAULT_ZOOM = 15;

interface TrackData {
  locations: LocationResponse[];
  geojson: FeatureCollection<MultiLineString>;
  bounds: [[number, number], [number, number]] | null;
}

export function TrackMap({ locations }: { locations: LocationResponse[] }) {
  const mapRef = useRef<MapRef>(null);
  const track = useMemo(() => buildTrack(locations), [locations]);
  const first = track.locations.at(0);
  const last = track.locations.at(-1);

  const fitTrack = useCallback(() => {
    const map = mapRef.current;
    if (!map || !first || !track.bounds) return;

    const [[west, south], [east, north]] = track.bounds;
    if (west === east && south === north) {
      map.flyTo({ center: [first.lon, first.lat], zoom: DEFAULT_ZOOM });
      return;
    }

    map.fitBounds(track.bounds, {
      padding: { top: 48, right: 48, bottom: 48, left: 48 },
      duration: 0,
      maxZoom: DEFAULT_ZOOM,
    });
  }, [first, track.bounds]);

  useEffect(() => {
    fitTrack();
  }, [fitTrack]);

  if (!first || !last) {
    return (
      <div className="bg-surface-sunken border-subtle text-muted-fg flex h-64 items-center justify-center rounded-xl border px-6 text-center text-sm">
        {strings.deviceDetail.mapEmpty}
      </div>
    );
  }

  return (
    <div
      className="border-subtle h-[420px] overflow-hidden rounded-xl border"
      role="region"
      aria-label={strings.deviceDetail.mapLabel}
    >
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: first.lon,
          latitude: first.lat,
          zoom: DEFAULT_ZOOM,
        }}
        mapStyle={MAP_STYLE}
        onLoad={fitTrack}
        cooperativeGestures
        dragRotate={false}
        pitchWithRotate={false}
        reuseMaps
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" showCompass={false} />

        <Source id="track" type="geojson" data={track.geojson}>
          <Layer
            id="track-casing"
            type="line"
            paint={{
              "line-color": "#171717",
              "line-opacity": 0.72,
              "line-width": 7,
            }}
            layout={{ "line-cap": "round", "line-join": "round" }}
          />
          <Layer
            id="track-line"
            type="line"
            paint={{ "line-color": "#f59e0b", "line-width": 4 }}
            layout={{ "line-cap": "round", "line-join": "round" }}
          />
        </Source>

        <TrackMarker
          location={first}
          label={strings.deviceDetail.trackStart}
          className="border-emerald-700 bg-emerald-400"
        />
        {last.id !== first.id ? (
          <TrackMarker
            location={last}
            label={strings.deviceDetail.trackEnd}
            className="border-amber-700 bg-amber-400"
          />
        ) : null}
      </Map>
    </div>
  );
}

function TrackMarker({
  location,
  label,
  className,
}: {
  location: LocationResponse;
  label: string;
  className: string;
}) {
  return (
    <Marker longitude={location.lon} latitude={location.lat} anchor="center">
      <span
        title={label}
        aria-label={label}
        className={`block size-4 rounded-full border-2 shadow-md ${className}`}
      />
    </Marker>
  );
}

function buildTrack(input: LocationResponse[]): TrackData {
  const locations = [...input]
    .filter(hasValidFix)
    .sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));

  const segments: number[][][] = [];
  let segment: number[][] = [];
  let previous: LocationResponse | undefined;

  for (const location of locations) {
    const gap = previous ? Date.parse(location.ts) - Date.parse(previous.ts) : 0;

    if (segment.length > 0 && gap > MAX_TRACK_GAP_MS) {
      if (segment.length >= 2) segments.push(segment);
      segment = [];
    }
    segment.push([location.lon, location.lat]);
    previous = location;
  }
  if (segment.length >= 2) segments.push(segment);

  const feature: Feature<MultiLineString> = {
    type: "Feature",
    properties: {},
    geometry: { type: "MultiLineString", coordinates: segments },
  };

  return {
    locations,
    geojson: { type: "FeatureCollection", features: [feature] },
    bounds: getBounds(locations),
  };
}

function hasValidFix(location: LocationResponse): boolean {
  return (
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lon) &&
    location.lat >= -90 &&
    location.lat <= 90 &&
    location.lon >= -180 &&
    location.lon <= 180 &&
    !(location.lat === 0 && location.lon === 0) &&
    (location.sats === null || location.sats >= 4)
  );
}

function getBounds(
  locations: LocationResponse[],
): [[number, number], [number, number]] | null {
  if (locations.length === 0) return null;

  let west = locations[0].lon;
  let east = locations[0].lon;
  let south = locations[0].lat;
  let north = locations[0].lat;

  for (const location of locations.slice(1)) {
    west = Math.min(west, location.lon);
    east = Math.max(east, location.lon);
    south = Math.min(south, location.lat);
    north = Math.max(north, location.lat);
  }

  return [
    [west, south],
    [east, north],
  ];
}
