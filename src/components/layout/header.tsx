"use client";

import { SidebarTrigger } from '@/components/ui/sidebar';
import Notifications from './notifications';
import UserNav from './user-nav';
import { useActivities } from '@/hooks/useActivities';

export default function AppHeader() {
  const { activities } = useActivities();
  const pendingActivities = activities.filter(activity => activity.status === 'Not-Verified');

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center gap-4 border-b border-primary bg-header-background px-4 text-header-foreground shadow-md sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <Notifications pendingActivities={pendingActivities} />
        <UserNav />
      </div>
    </header>
  );
}
