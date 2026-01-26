
"use client";

import { SidebarTrigger } from '@/components/ui/sidebar';
import UserNav from './user-nav';
import Notifications from './notifications';
import { useActivities } from '@/hooks/useActivities';

export default function AppHeader() {
  const { activities } = useActivities();
  
  const pendingActivities = activities.filter(a => a.status === 'Pending');

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-primary bg-header-background px-4 text-header-foreground shadow-md sm:px-6">
      <SidebarTrigger className="sm:hidden" />
      <div className="flex-1" />
      
      <Notifications pendingActivities={pendingActivities} />

      <UserNav />
    </header>
  );
}
