import { getLatestLocations, listDevices } from "@/lib/api/generated/argus-server";
import { DashboardView } from "@/modules/dashboard";

export default async function DashboardPage() {
  const [devices, latest] = await Promise.all([listDevices(), getLatestLocations()]);

  return <DashboardView initialDevices={devices} initialLocations={latest} />;
}
