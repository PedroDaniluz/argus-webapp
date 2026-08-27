import { listDevices } from "@/lib/api/generated/argus-server";
import { DevicesView } from "@/modules/devices";

export default async function DevicesPage() {
  const devices = await listDevices();
  return <DevicesView initialDevices={devices} />;
}
