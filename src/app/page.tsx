import Home from "./home-page";
import { isCentralAdminSessionValid } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const canEdit = await isCentralAdminSessionValid();
  return <Home canEdit={canEdit} />;
}
