import DashboardCards from '@/components/dashboard/dashboard-cards';
import Charts from '@/components/dashboard/charts';
import RecentActivity from '@/components/dashboard/recent-activity';

export default function DashboardPage() {
  return (
    <div className="w-full flex flex-1 flex-col gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      
      <DashboardCards />
      
      <div className="grid grid-cols-1 gap-8">
        <Charts />
        <RecentActivity />
      </div>
    </div>
  );
}
