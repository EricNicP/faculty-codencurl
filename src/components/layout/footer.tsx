import { University, Heart } from 'lucide-react';
import Link from 'next/link';

export default function AppFooter() {
  return (
    <footer className="mt-auto border-t bg-header-background px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center md:flex-row">
        <div className="flex items-center gap-2">
          <University className="size-6 text-primary" />
          <span className="text-lg font-semibold text-header-foreground">Faculty Hub</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Faculty Hub. All rights reserved.
        </p>
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          Made with <Heart className="size-4 text-red-500" /> by your AI assistant.
        </div>
      </div>
    </footer>
  );
}
