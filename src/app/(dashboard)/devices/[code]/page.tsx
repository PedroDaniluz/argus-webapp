import { getDevice, getLocationHistory } from "@/lib/api/generated/argus-server";
import { DeviceDetailView } from "@/modules/device-detail";

export default async function DeviceDetailPage({
  params,
  searchParams,
}: PageProps<"/devices/[code]">) {
  const { code } = await params;
  const query = await searchParams;

  const from = typeof query.from === "string" ? query.from : undefined;
  const to = typeof query.to === "string" ? query.to : undefined;

  const [device, history] = await Promise.all([
    getDevice(code),
    getLocationHistory({ device: code, from, to }),
  ]);

  return (
    <DeviceDetailView device={device} initialPage={history} filters={{ from, to }} />
  );
}
