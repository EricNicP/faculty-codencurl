import DashboardCards from '@/components/dashboard/dashboard-cards';
import Charts from '@/components/dashboard/charts';
import RecentActivity from '@/components/dashboard/recent-activity';

export default function DashboardPage() {
  return (
    <div className="w-full space-y-8 flex flex-col flex-1">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      
      <DashboardCards />
      
      <div className="space-y-8">
        <Charts />
        <RecentActivity />
      </div>
    </div>
  );
}
