import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import CopySettingsForm from "../components/CopySettingsForm";
import { PageHeader } from "../../../shared/components/ui/States";

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="rise mx-auto max-w-3xl">
        <PageHeader
          title="Settings"
          description="Alerts, order size, and whether walfi should prepare copy trades. Signing always stays in your wallet."
        />
        <CopySettingsForm />
      </div>
    </DashboardLayout>
  );
}
