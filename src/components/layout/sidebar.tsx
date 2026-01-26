'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  CheckCircle,
  BarChart3,
  FileText,
  Settings,
  University,
  CalendarPlus,
  Trophy,
} from 'lucide-react';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/approvals', label: 'Verification', icon: CheckCircle },
  { href: '/student-leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/portfolios', label: 'Student Details', icon: FileText },
  { href: '/add-events', label: 'Add Events', icon: CalendarPlus },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      side="left"
      collapsible="icon"
      className="hidden border-r bg-sidebar text-sidebar-foreground sm:flex"
    >
      <SidebarHeader className="p-4">
        <Link href="/" className="inline-flex items-center gap-2 rounded-md bg-lime-400 p-2"
            aria-label="Faculty Hub Home">
          <University className="size-7 text-lime-950" />
          <span className="text-lg font-semibold text-lime-950">Faculty Hub</span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="p-4">
        <SidebarMenu>
          {menuItems.map(({ href, label, icon: Icon }) => (
            <SidebarMenuItem key={label}>
              <SidebarMenuButton
                asChild
                isActive={pathname === href || (href !== '/' && pathname.startsWith(href))}
                tooltip={{ children: label }}
                className="rounded-lg border-2 border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent/80 data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
              >
                <Link href={href}>
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
