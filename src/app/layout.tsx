import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import AppFooter from '@/components/layout/footer';

export const metadata: Metadata = {
  title: 'Faculty Hub',
  description: 'Smart Student Hub – Faculty Panel',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased h-full">
        <SidebarProvider>
          <div className="flex h-full">
            <AppSidebar />
            <div className="flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
              <AppHeader />
              <main className="flex-1 p-4 sm:p-6 lg:p-8">
                {children}
              </main>
              <AppFooter />
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
