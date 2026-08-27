"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Timestamp } from "@/components/timestamp";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrackView } from "./components/track-view";
import { useGetLocationHistoryInfinite } from "@/lib/api/generated/argus-browser";
import { distanceMeters, formatDistance, formatDuration } from "@/lib/format";
import { strings } from "@/lib/strings";
import type {
  DeviceResponse,
  LocationPage,
  LocationResponse,
} from "@/lib/api/generated/model";

/** Below this the vehicle is stopped, not creeping. GNSS noise lives here. */
const MOVING_THRESHOLD_MPS = 0.5;
/** A gap longer than this is a reporting hole, not time spent moving. */
const MAX_GAP_SECONDS = 120;

interface DeviceDetailViewProps {
  device: DeviceResponse;
  initialPage: LocationPage;
  filters: { from?: string; to?: string };
}

export function DeviceDetailView({
  device,
  initialPage,
  filters,
}: DeviceDetailViewProps) {
  const router = useRouter();
  const [from, setFrom] = useState(toLocalInput(filters.from));
  const [to, setTo] = useState(toLocalInput(filters.to));

  const history = useGetLocationHistoryInfinite(
    {
      device: device.code,
      from: filters.from,
      to: filters.to,
    },
    {
      query: {
        initialData: { pages: [initialPage], pageParams: [filters.to] },
        initialPageParam: filters.to,
        getNextPageParam: (page: LocationPage) => page.nextCursor ?? undefined,
      },
    },
  );

  const locations = useMemo(
    () => (history.data?.pages ?? []).flatMap((page) => page.items),
    [history.data],
  );
  const summary = useMemo(() => summarise(locations), [locations]);

  function applyFilters() {
    const params = new URLSearchParams();
    if (from) params.set("from", new Date(from).toISOString());
    if (to) params.set("to", new Date(to).toISOString());
    router.push(`/devices/${device.code}?${params}`);
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="telemetry label">{device.code}</p>
        <h1 className="font-display text-h1 font-semibold">{device.label}</h1>
      </header>

      <section className="space-y-3">
        <h2 className="label">{strings.deviceDetail.history}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="from">{strings.deviceDetail.from}</Label>
            <Input
              id="from"
              type="datetime-local"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="telemetry w-56"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="to">{strings.deviceDetail.to}</Label>
            <Input
              id="to"
              type="datetime-local"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="telemetry w-56"
            />
          </div>
          <Button onClick={applyFilters}>{strings.deviceDetail.apply}</Button>
          <Button
            variant="ghost"
            onClick={() => {
              setFrom("");
              setTo("");
              router.push(`/devices/${device.code}`);
            }}
          >
            {strings.deviceDetail.clear}
          </Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="label">{strings.deviceDetail.summary}</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat
            label={strings.deviceDetail.sampleCount}
            value={String(locations.length)}
          />
          <Stat
            label={strings.deviceDetail.distance}
            value={formatDistance(summary.distanceMeters)}
          />
          <Stat
            label={strings.deviceDetail.movingTime}
            value={formatDuration(summary.movingSeconds)}
          />
          <Stat
            label={strings.deviceDetail.firstSample}
            value={summary.first ? <Timestamp value={summary.first} /> : "—"}
          />
          <Stat
            label={strings.deviceDetail.lastSample}
            value={summary.last ? <Timestamp value={summary.last} /> : "—"}
          />
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="label">{strings.deviceDetail.track}</h2>
        <TrackView locations={locations} />
        <div className="flex justify-center pt-2">
          {history.hasNextPage ? (
            <Button
              variant="ghost"
              onClick={() => history.fetchNextPage()}
              disabled={history.isFetchingNextPage}
            >
              {history.isFetchingNextPage
                ? strings.common.loading
                : strings.deviceDetail.loadMore}
            </Button>
          ) : locations.length > 0 ? (
            <p className="text-muted-fg text-label">{strings.deviceDetail.noMore}</p>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Card className="bg-surface border-subtle gap-0 p-4">
      <dt className="label">{label}</dt>
      <dd className="telemetry text-mono mt-1.5">{value}</dd>
    </Card>
  );
}

/**
 * Distance and moving time from the loaded window only. Gaps longer than
 * `MAX_GAP_SECONDS` are skipped: a device that went quiet for an hour was not
 * driving for that hour, and counting it would inflate both numbers.
 */
function summarise(locations: LocationResponse[]) {
  const ordered = [...locations].sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts));
  let distance = 0;
  let movingSeconds = 0;

  for (let i = 1; i < ordered.length; i += 1) {
    const previous = ordered[i - 1];
    const current = ordered[i];
    const gap = (Date.parse(current.ts) - Date.parse(previous.ts)) / 1000;
    if (gap <= 0 || gap > MAX_GAP_SECONDS) continue;

    distance += distanceMeters(previous, current);
    const speed = current.speedMps ?? 0;
    if (speed >= MOVING_THRESHOLD_MPS) movingSeconds += gap;
  }

  return {
    distanceMeters: distance,
    movingSeconds,
    first: ordered.at(0)?.ts ?? null,
    last: ordered.at(-1)?.ts ?? null,
  };
}

/** `datetime-local` wants `YYYY-MM-DDTHH:mm` in local time, not an ISO instant. */
function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
