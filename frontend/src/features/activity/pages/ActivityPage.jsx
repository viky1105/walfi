import DashboardLayout from "../../../shared/layouts/DashboardLayout";
import ActivityFeed from "../components/ActivityFeed";

export default function ActivityPage() {
  return (
    <DashboardLayout>
      <div className="rise">
        <ActivityFeed />
      </div>
    </DashboardLayout>
  );
}
