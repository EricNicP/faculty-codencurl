
import { Suspense } from 'react';
import PortfolioViewer from "./components/portfolio-viewer";

function PortfolioPageContent() {
  return (
    <div className="w-full flex flex-col flex-1">
      <div className="pb-8">
        <h1 className="text-3xl font-bold tracking-tight">Student Details</h1>
        <p className="text-muted-foreground">Search for students and view their comprehensive portfolios.</p>
      </div>
      <div className="flex flex-col flex-1">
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
