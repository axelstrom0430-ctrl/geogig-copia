import { redirect } from "next/navigation";
import { getCurrentCompany } from "@/lib/auth";
import CompanyPanel from "@/components/CompanyPanel";

export const dynamic = "force-dynamic";

export default function CompanyPanelPage() {
  const company = getCurrentCompany();
  if (!company) redirect("/foretag/logga-in");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Servicepanel</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Inloggad som <strong>{company.name}</strong> (org.nr {company.org_nr}).
          Poster ni skapar signeras automatiskt med er nyckel och blir
          permanenta.
        </p>
      </div>
      <CompanyPanel />
    </div>
  );
}
