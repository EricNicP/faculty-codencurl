
import { Suspense } from 'react';
import PortfolioViewer from "./components/portfolio-viewer";

function PortfolioPageContent() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Student Portfolios</h1>
      <PortfolioViewer />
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
