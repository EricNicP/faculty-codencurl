
import { Suspense } from 'react';
import PortfolioViewer from "./components/portfolio-viewer";

function PortfolioPageContent() {
  return (
    <div className="w-full flex flex-1 flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Student Details</h1>
        <p className="text-muted-foreground">Search for students and view their comprehensive portfolios.</p>
      </div>
      <div className="flex flex-1 flex-col">
        <PortfolioViewer />
      </div>
    </div>
  );
}

export default function PortfoliosPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PortfolioPageContent />
    </Suspense>
  );
}
