
"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from 'next/navigation'
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Download, FileText, CheckCircle, User, ChevronRight, Award as AwardIcon } from "lucide-react";
import type { Student } from "@/lib/types";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useStudents } from "@/hooks/useStudents";
import { useActivities } from "@/hooks/useActivities";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { iconMap } from "@/app/gamification/page";
import { rtdb } from "@/lib/firebase";
import { ref, query, orderByChild, equalTo, get } from "firebase/database";

export default function PortfolioViewer() {
  const router = useRouter();
  const searchParams = useSearchParams()
  const { students, loading: studentsLoading } = useStudents();
  const { activities, loading: activitiesLoading } = useActivities();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const { toast } = useToast();

  const departments = useMemo(() => ["all", ...Array.from(new Set(students.map(s => s.department)))], [students]);
  const years = useMemo(() => ["all", ...Array.from(new Set(students.map(s => s.year.toString()))).sort()], [students]);


  const filteredStudents = useMemo(() => {
    return students.filter(student => {
        const nameMatch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
        const departmentMatch = departmentFilter === 'all' || student.department === departmentFilter;
        const yearMatch = yearFilter === 'all' || student.year.toString() === yearFilter;
        return nameMatch && departmentMatch && yearMatch;
    });
  }, [students, searchTerm, departmentFilter, yearFilter]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    const params = new URLSearchParams(searchParams.toString());
    params.set('studentId', student.id);
    router.push(`/portfolios?${params.toString()}`);
  };

  const handleBackToList = () => {
    setSelectedStudent(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('studentId');
    router.push(`/portfolios?${params.toString()}`);
  }

  const handleDownloadPdf = () => {
    if (selectedStudent) {
      toast({
        title: "Download Started",
        description: `Portfolio for ${selectedStudent.name} is being generated.`,
      });
    }
  };

  useEffect(() => {
    const studentId = searchParams.get('studentId');
    const department = searchParams.get('department');
    const year = searchParams.get('year');
    const query = searchParams.get('q');

    if(query) setSearchTerm(query);
    if (department) setDepartmentFilter(department);
    if (year) setYearFilter(year);

    if (studentId && students.length > 0) {
      const student = students.find(s => s.id === studentId);
      setSelectedStudent(student || null);
    } else {
        setSelectedStudent(null);
    }
  }, [searchParams, students]);


  useEffect(() => {
    if (selectedStudent) {
      const studentActivities = activities.filter(a => a.student.id === selectedStudent.id);
      
      const fetchAwardedBadges = async () => {
        if (!selectedStudent.adminId) return;
        const badgesQuery = query(
          ref(rtdb, `awarded_badges/${selectedStudent.adminId}`),
          orderByChild('studentId'),
          equalTo(selectedStudent.id)
        );
        const snapshot = await get(badgesQuery);
        const awardedBadges: any[] = [];
        if (snapshot.exists()) {
          snapshot.forEach(childSnapshot => {
            awardedBadges.push({ id: childSnapshot.key, ...childSnapshot.val() });
          });
        }
        setSelectedStudent(prev => prev ? { ...prev, portfolio: { ...prev.portfolio, activities: studentActivities, awardedBadges } } : null);
      }
      
      fetchAwardedBadges();
    }
  }, [activities, selectedStudent]);
  
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm) {
        params.set('q', searchTerm);
    } else {
        params.delete('q');
    }
    if (departmentFilter !== 'all') {
        params.set('department', departmentFilter)
    } else {
        params.delete('department');
    }
    if (yearFilter !== 'all') {
        params.set('year', yearFilter)
    } else {
        params.delete('year');
    }

    router.replace(`/portfolios?${params.toString()}`, {scroll: false});
  }, [searchTerm, departmentFilter, yearFilter, router, searchParams]);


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
               <Button variant="outline" size="sm" onClick={handleBackToList}>Back to list</Button>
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
          <CardContent className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 space-y-6">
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
              </div>
              <div className="md:col-span-1">
                 <h3 className="font-semibold text-lg mb-2">Awarded Badges</h3>
                  {selectedStudent.portfolio.awardedBadges && selectedStudent.portfolio.awardedBadges.length > 0 ? (
                    <ul className="space-y-3">
                      {selectedStudent.portfolio.awardedBadges.map(awarded => (
                        <li key={awarded.id} className="flex items-center gap-3 rounded-lg border p-3">
                            {iconMap[awarded.badge.icon as keyof typeof iconMap]}
                          <div>
                            <p className="font-semibold">{awarded.badge.name}</p>
                            <p className="text-xs text-muted-foreground">Awarded on {new Date(awarded.awardedAt).toLocaleDateString()}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-center py-10 border rounded-lg">
                        <AwardIcon className="mx-auto h-10 w-10 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">No badges awarded yet.</p>
                    </div>
                  )}
              </div>
          </CardContent>
        </Card>
      ) : !isLoading && (
        <Card className="rounded-2xl border shadow-lg">
          <CardHeader>
            <CardTitle>Students</CardTitle>
            <CardDescription>
              Showing {filteredStudents.length} of {students.length} students. Select a student to view their portfolio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <li key={student.id}>
                    <button 
                      className="flex items-center justify-between w-full p-4 hover:bg-muted/50 rounded-lg transition-colors"
                      onClick={() => handleSelectStudent(student)}
                    >
                      <div className="flex items-center gap-4">
                        <Image
                          src={student.avatarUrl}
                          width={40}
                          height={40}
                          alt={student.name}
                          className="rounded-full"
                          data-ai-hint="student avatar"
                        />
                        <div>
                          <p className="font-medium text-left">{student.name}</p>
                          <p className="text-sm text-muted-foreground text-left">{student.department} - Year {student.year}</p>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </button>
                  </li>
                ))
              ) : (
                <li className="text-center py-12 text-muted-foreground">
                    <User className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Students Found</h3>
                    <p>Try adjusting your search or filter criteria.</p>
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
