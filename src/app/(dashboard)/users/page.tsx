import { notFound } from "next/navigation";

import { currentSession } from "@/lib/api/http-server";
import { listUsers } from "@/lib/api/generated/argus-server";
import { decodeAccessClaims } from "@/lib/session";
import { UsersView } from "@/modules/users";

export default async function UsersPage() {
  // The API is the real gate; this only avoids rendering a shell that would
  // come back 403 anyway.
  const session = await currentSession();
  const claims = session ? decodeAccessClaims(session.accessToken) : null;
  if (claims?.role !== "ADMIN") notFound();

  const users = await listUsers();
  return <UsersView initialUsers={users} />;
}
