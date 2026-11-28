import CentralCouncil from "@/components/central-council";
import { isCentralAdminSessionValid } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function CentralCouncilPage() {
  const canEdit = await isCentralAdminSessionValid();
  return <CentralCouncil canEdit={canEdit} />;
}
