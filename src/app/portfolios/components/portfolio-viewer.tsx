
"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from 'next/navigation'
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Download, FileText, CheckCircle, Loader2 } from "lucide-react";
import type { Student } from "@/lib/types";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useStudents } from "@/hooks/useStudents";
import { useActivities } from "@/hooks/useActivities";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PortfolioViewer() {
  const router = useRouter();
  const searchParams = useSearchParams()
  const { students, loading: studentsLoading } = useStudents();
  const { activities, loading: activitiesLoading } = useActivities();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || "");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const { toast } = useToast();

  const departments = useMemo(() => ["all", ...Array.from(new Set(students.map(s => s.department)))], [students]);
  const years = useMemo(() => ["all", ...Array.from(new Set(students.map(s => s.year.toString()))).sort()], [students]);


  const filteredStudents = useMemo(() => {
    return students.filter(student => {
        const departmentMatch = departmentFilter === 'all' || student.department === departmentFilter;
        const yearMatch = yearFilter === 'all' || student.year.toString() === yearFilter;
        return departmentMatch && yearMatch;
    });
  }, [students, departmentFilter, yearFilter]);

  const handleSearch = () => {
    const student = filteredStudents.find((s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setSelectedStudent(student || null);
    
    const params = new URLSearchParams();
    if (searchTerm) params.set('q', searchTerm);
    if (departmentFilter !== 'all') params.set('department', departmentFilter);
    if (yearFilter !== 'all') params.set('year', yearFilter);

    router.push(`/portfolios?${params.toString()}`);
  };

  const handleDownloadPdf = () => {
    if (selectedStudent) {
      toast({
        title: "Download Started",
        description: `Portfolio for ${selectedStudent.name} is being generated.`,
      });
    }
  };

  useEffect(() => {
    const query = searchParams.get('q');
    const department = searchParams.get('department');
    const year = searchParams.get('year');

    if (department) setDepartmentFilter(department);
    if (year) setYearFilter(year);

    if (query && students.length > 0) {
      setSearchTerm(query);
      const student = filteredStudents.find((s) =>
        s.name.toLowerCase().includes(query.toLowerCase())
      );
      setSelectedStudent(student || null);
    } else {
        setSelectedStudent(null);
    }
  }, [searchParams, students, filteredStudents]);


  useEffect(() => {
    if (selectedStudent) {
      const studentActivities = activities.filter(a => a.student.id === selectedStudent.id);
      setSelectedStudent(prev => prev ? { ...prev, portfolio: { ...prev.portfolio, activities: studentActivities } } : null);
    }
  }, [activities, selectedStudent]);

  const isLoading = studentsLoading || activitiesLoading;


  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-3">
              <div className="flex w-full max-w-lg items-center space-x-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                    type="text"
                    placeholder="Search by student name..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
              </div>
            </div>
            <div>
                <label className="text-sm font-medium">Department</label>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by Department" />
                    </SelectTrigger>
                    <SelectContent>
                        {departments.map(dep => <SelectItem key={dep} value={dep}>{dep === 'all' ? 'All Departments' : dep}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
             <div>
                <label className="text-sm font-medium">Year</label>
                <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger>
                        <SelectValue placeholder="Filter by Year" />
                    </SelectTrigger>
                    <SelectContent>
                        {years.map(year => <SelectItem key={year} value={year}>{year === 'all' ? 'All Years' : year}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <Button onClick={handleSearch} className="w-full md:w-auto">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
          <Card className="rounded-2xl border shadow-lg">
              <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
              <CardContent><Skeleton className="h-40 w-full" /></CardContent>
          </Card>
      )}

      {!isLoading && selectedStudent ? (
        <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-4">
              <Image
                src={selectedStudent.avatarUrl}
                width={64}
                height={64}
                alt={selectedStudent.name}
                className="rounded-full"
                data-ai-hint="student portrait"
              />
              <div>
                <CardTitle className="text-2xl">{selectedStudent.name}</CardTitle>
                <CardDescription>{selectedStudent.email}</CardDescription>
              </div>
            </div>
            <Button onClick={handleDownloadPdf}>
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2">Portfolio Summary</h3>
              <p className="text-muted-foreground">{selectedStudent.portfolio.summary}</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Verified Activities</h3>
              <ul className="space-y-3">
                {selectedStudent.portfolio.activities.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                        {activity.status === "Approved" ? (
                            <CheckCircle className="h-5 w-5 text-blue-500" />
                        ) : (
                            <FileText className="h-5 w-5 text-muted-foreground" />
                        )}
                    </div>
                    <div>
                      <p className="font-medium">{activity.activityTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.category} - {activity.date}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      ) : !isLoading && (
        <div className="flex flex-col items-center justify-center text-center py-16 border-2 border-dashed rounded-2xl">
            <Search className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold">No Student Selected</h3>
            <p className="text-muted-foreground">Search for a student or use the filters to find a portfolio.</p>
        </div>
      )}
    </div>
  );
}
