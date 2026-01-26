"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from 'next/navigation'
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Download, User, ChevronRight } from "lucide-react";
import type { Student, Activity } from "@/lib/types";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useStudents } from "@/hooks/useStudents";
import { useActivities } from "@/hooks/useActivities";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import jsPDF from 'jspdf';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";


export default function PortfolioViewer() {
  const router = useRouter();
  const searchParams = useSearchParams()
  const { students, loading: studentsLoading } = useStudents();
  const { activities, loading: activitiesLoading } = useActivities();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const { toast } = useToast();

  const filteredStudents = useMemo(() => {
    const appliedSearchTerm = searchParams.get('q') || "";
    return students.filter(student => 
      student.name.toLowerCase().includes(appliedSearchTerm.toLowerCase())
    );
  }, [students, searchParams]);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    const params = new URLSearchParams(searchParams.toString());
    params.set('studentId', student.id);
    router.push(`/portfolios?${params.toString()}`);
  };

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm) {
      params.set("q", searchTerm);
    } else {
      params.delete("q");
    }
    // Selecting a student should be cleared on new search
    params.delete('studentId');
    setSelectedStudent(null);
    router.push(`/portfolios?${params.toString()}`);
  };

  const handleDownloadPdf = () => {
    if (!selectedStudent) {
        toast({
            title: "Error",
            description: "No student selected.",
            variant: "destructive"
        });
        return;
    }

    const studentActivities = activities.filter(activity => activity.uid === selectedStudent.id);
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Student Portfolio", 105, 20, { align: 'center' });
    doc.setFontSize(16);
    doc.text("Student Details", 20, 40);
    doc.setFontSize(12);
    doc.text(`Name: ${selectedStudent.name}`, 20, 50);
    doc.text(`Email: ${selectedStudent.email}`, 20, 58);
    doc.text(`Phone: ${selectedStudent.phone || 'N/A'}`, 20, 66);
    doc.text(`Interests: ${(selectedStudent.interests || []).join(', ') || 'N/A'}`, 20, 74);
    doc.setFontSize(16);
    doc.text("Participated Events", 20, 90);
    doc.setFontSize(10);
    let yPos = 100;
    const tableHeaders = ["Title", "Date", "Type"];
    const colWidths = [100, 30, 40];
    doc.setFont("helvetica", "bold");
    doc.text(tableHeaders[0], 20, yPos);
    doc.text(tableHeaders[1], 20 + colWidths[0], yPos);
    doc.text(tableHeaders[2], 20 + colWidths[0] + colWidths[1], yPos);
    yPos += 2;
    doc.line(20, yPos, 190, yPos);
    yPos += 8;
    doc.setFont("helvetica", "normal");
    if (studentActivities.length > 0) {
        studentActivities.forEach(activity => {
            if (yPos > 280) {
                doc.addPage();
                yPos = 20;
            }
            const titleLines = doc.splitTextToSize(activity.activityTitle, colWidths[0] - 5);
            const titleLineHeight = titleLines.length * 5;
            doc.text(titleLines, 20, yPos);
            doc.text(activity.date, 20 + colWidths[0], yPos);
            doc.text(activity.type, 20 + colWidths[0] + colWidths[1], yPos);
            yPos += Math.max(titleLineHeight, 10);
        });
    } else {
        doc.text("No participated events found.", 20, yPos);
    }
    doc.save(`${selectedStudent.name.replace(/\s/g, '_')}_portfolio.pdf`);
    toast({
        title: "PDF Generated",
        description: `Portfolio for ${selectedStudent.name} has been downloaded.`,
    });
};

  useEffect(() => {
    const studentId = searchParams.get('studentId');
    const query = searchParams.get('q');
    setSearchTerm(query || "");

    if (studentId && students.length > 0) {
      const student = students.find(s => s.id === studentId);
      setSelectedStudent(student || null);
    } else {
        setSelectedStudent(null);
    }
  }, [searchParams, students]);

  const isLoading = studentsLoading || activitiesLoading;
  
  const studentActivities = useMemo(() => {
    if (!selectedStudent) return [];
    return activities.filter(activity => activity.uid === selectedStudent.id);
  }, [selectedStudent, activities]);

  const getStatusVariant = (status: Activity["status"]) => {
    switch (status) {
      case "Verified":
        return "default";
      case "Not-Verified":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="flex flex-col gap-6 lg:col-span-2">
          <Card className="w-full rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-sky-100 dark:bg-slate-800">
            <CardContent className="p-6">
              <div className="flex w-full items-center space-x-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                    type="text"
                    placeholder="Search by student name..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSearch();
                      }
                    }}
                    />
                </div>
                <Button onClick={handleSearch}>Search</Button>
              </div>
            </CardContent>
          </Card>
          
          <Card className="w-full rounded-2xl border shadow-lg bg-sky-100 dark:bg-slate-800 transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 flex flex-col flex-1">
            <CardHeader>
              <CardTitle>Students</CardTitle>
              <CardDescription>
                Showing {filteredStudents.length} of {students.length} students.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : (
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
                                    <p className="text-sm text-muted-foreground text-left">{student.email}</p>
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
                                <p>Try adjusting your search criteria.</p>
                            </li>
                        )}
                    </ul>
                )}
            </CardContent>
          </Card>
      </div>

      <div className="flex flex-col gap-6 lg:col-span-3">
          {selectedStudent ? (
              <>
                  <Card className="w-full rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-sky-100 dark:bg-slate-800">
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
                          <div className="flex items-center gap-2">
                              <Button onClick={handleDownloadPdf} disabled={isLoading}>
                                  <Download className="mr-2 h-4 w-4" />
                                  {isLoading ? "Loading Data..." : "Download PDF"}
                              </Button>
                          </div>
                      </CardHeader>
                      <CardContent className="space-y-6">
                          <div>
                              <h3 className="font-semibold text-lg mb-2">Interests</h3>
                              <div className="flex flex-wrap gap-2">
                                  {selectedStudent.interests?.map((interest, index) => (
                                      <Badge key={index} variant="secondary">{interest}</Badge>
                                  ))}
                                  {(!selectedStudent.interests || selectedStudent.interests.length === 0) && (
                                      <p className="text-muted-foreground text-sm">No interests listed.</p>
                                  )}
                              </div>
                          </div>
                          <div>
                              <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
                              <p className="text-muted-foreground">Phone: {selectedStudent.phone || 'Not available'}</p>
                          </div>
                      </CardContent>
                  </Card>
                  
                  <Card className="w-full rounded-2xl border shadow-lg bg-sky-100 dark:bg-slate-800 transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 flex flex-col flex-1">
                      <CardHeader>
                          <CardTitle>Participated Activities</CardTitle>
                          <CardDescription>A list of all activities this student has participated in.</CardDescription>
                      </CardHeader>
                      <CardContent className="flex-1">
                          <Table>
                              <TableHeader>
                                  <TableRow>
                                      <TableHead>Activity Title</TableHead>
                                      <TableHead>Category</TableHead>
                                      <TableHead>Date</TableHead>
                                      <TableHead>Status</TableHead>
                                  </TableRow>
                              </TableHeader>
                              <TableBody>
                                  {studentActivities.length > 0 ? (
                                      studentActivities.map(activity => (
                                          <TableRow key={activity.id}>
                                              <TableCell className="font-medium">{activity.activityTitle}</TableCell>
                                              <TableCell>{activity.category}</TableCell>
                                              <TableCell>{activity.date}</TableCell>
                                              <TableCell>
                                                  <Badge variant={getStatusVariant(activity.status)}>
                                                      {activity.status}
                                                  </Badge>
                                              </TableCell>
                                          </TableRow>
                                      ))
                                  ) : (
                                      <TableRow>
                                          <TableCell colSpan={4} className="h-24 text-center">
                                              This student has not participated in any activities yet.
                                          </TableCell>
                                      </TableRow>
                                  )}
                              </TableBody>
                          </Table>
                      </CardContent>
                  </Card>
              </>
          ) : (
              <Card className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed bg-sky-100/50 dark:bg-slate-800/50">
                  <div className="text-center text-muted-foreground p-8">
                      <User className="mx-auto h-12 w-12" />
                      <h3 className="mt-4 text-lg font-semibold">Select a Student</h3>
                      <p className="mt-1 text-sm">Choose a student from the list to view their detailed portfolio.</p>
                  </div>
              </Card>
          )}
      </div>
    </div>
  );
}
