
"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from 'next/navigation'
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Search, Download, User, ChevronRight } from "lucide-react";
import type { Student } from "@/lib/types";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useStudents } from "@/hooks/useStudents";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";


export default function PortfolioViewer() {
  const router = useRouter();
  const searchParams = useSearchParams()
  const { students, loading: studentsLoading } = useStudents();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const { toast } = useToast();

  const filteredStudents = useMemo(() => {
    return students.filter(student => 
      student.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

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
        title: "Feature Not Available",
        description: `PDF download for ${selectedStudent.name} is not supported.`,
      });
    }
  };

  useEffect(() => {
    const studentId = searchParams.get('studentId');
    const query = searchParams.get('q');

    if(query) setSearchTerm(query);

    if (studentId && students.length > 0) {
      const student = students.find(s => s.id === studentId);
      setSelectedStudent(student || null);
    } else {
        setSelectedStudent(null);
    }
  }, [searchParams, students]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm) {
        params.set('q', searchTerm);
    } else {
        params.delete('q');
    }
    router.replace(`/portfolios?${params.toString()}`, {scroll: false});
  }, [searchTerm, router, searchParams]);


  const isLoading = studentsLoading;

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
        <CardContent className="p-6">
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
      ) : !isLoading && (
        <Card className="rounded-2xl border shadow-lg">
          <CardHeader>
            <CardTitle>Students</CardTitle>
            <CardDescription>
              Showing {filteredStudents.length} of {students.length} students. Select a student to view their details.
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
