
"use client";

import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useEffect } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import AppFooter from '@/components/layout/footer';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isAuthPage = pathname === '/login' || pathname === '/signup';

  useEffect(() => {
    if (!loading && !user && !isAuthPage) {
      router.push('/login');
    }
    if (!loading && user && isAuthPage) {
      router.push('/');
    }
  }, [user, loading, router, isAuthPage, pathname]);

  // For auth pages, we show a full-screen loader or the page content
  if (isAuthPage) {
    if (loading || user) { // Show loader while checking auth or redirecting
      return (
        <div className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
              </div>
          </div>
        </div>
      );
    }
    return <>{children}</>; // Show login/signup form
  }

  // For main app pages, we render the layout shell immediately to prevent "shake"
  return (
    <SidebarProvider>
      <div className="flex h-full bg-background">
        <AppSidebar />
        <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <AppHeader />
          <main className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8">
            {/* Show content skeleton if loading or user not available yet,
                the useEffect will handle the redirect */}
            {(loading || !user) ? (
               <div className="space-y-8">
                  <Skeleton className="h-10 w-1/3" />
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <Skeleton className="h-28 rounded-2xl" />
                    <Skeleton className="h-28 rounded-2xl" />
                    <Skeleton className="h-28 rounded-2xl" />
                    <Skeleton className="h-28 rounded-2xl" />
                  </div>
                  <div className="grid gap-8">
                    <Skeleton className="h-96 rounded-2xl" />
                  </div>
               </div>
            ) : (
              children
            )}
          </main>
          <AppFooter />
        </div>
      </div>
    </SidebarProvider>
  );
}
