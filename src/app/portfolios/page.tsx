
import { Suspense } from 'react';
import PortfolioViewer from "./components/portfolio-viewer";
import AttendanceUploader from "./components/attendance-uploader";
import GpaUploader from './components/gpa-uploader';

function PortfolioPageContent() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Student Details</h1>
        <p className="text-muted-foreground">Search for students and manage attendance records.</p>
      </div>
      <div className='space-y-8'>
        <AttendanceUploader />
        <GpaUploader />
      </div>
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
