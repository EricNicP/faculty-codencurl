
"use client";

import { useState } from "react";
import { db } from "@/lib/firebase";
import { writeBatch, doc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const studentsData = [
  {
    id: "student-1",
    name: "Alex Johnson",
    email: "alex.j@example.com",
    avatarUrl: "https://picsum.photos/seed/3/40/40",
    summary: "Proactive and engaged student with a strong interest in technology and leadership roles. Consistently participates in workshops and seminars to build skills.",
    department: "Computer Science",
    year: 3,
  },
  {
    id: "student-2",
    name: "Maria Garcia",
    email: "maria.g@example.com",
    avatarUrl: "https://picsum.photos/seed/4/40/40",
    summary: "Creative student passionate about social causes and community service. Actively seeks out volunteering opportunities and has a good academic record.",
    department: "Social Work",
    year: 2,
  },
  {
    id: "student-3",
    name: "Chen Wei",
    email: "chen.w@example.com",
    avatarUrl: "https://picsum.photos/seed/5/40/40",
    summary: "Detail-oriented and analytical student with a focus on research and certifications. Strong academic performer with an interest in data science.",
    department: "Data Science",
    year: 4,
  },
  {
    id: "student-4",
    name: "Ben Carter",
    email: "ben.c@example.com",
    avatarUrl: "https://picsum.photos/seed/6/40/40",
    summary: "Ambitious student with a keen interest in entrepreneurship and business. Actively participates in internships and networking events.",
    department: "Business Administration",
    year: 3,
  },
  {
    id: "student-5",
    name: "Priya Patel",
    email: "priya.p@example.com",
    avatarUrl: "https://picsum.photos/seed/7/40/40",
    summary: "Dedicated student with a passion for software development. Focuses on certifications and workshops to enhance technical skills.",
    department: "Computer Science",
    year: 4,
  },
];

const activitiesData = [
    // Alex Johnson's Activities
    { studentId: "student-1", studentName: "Alex Johnson", studentAvatar: "https://picsum.photos/seed/3/40/40", activityTitle: "AI & Machine Learning Workshop", category: "Workshop", status: "Approved", date: "2023-11-15" },
    { studentId: "student-1", studentName: "Alex Johnson", studentAvatar: "https://picsum.photos/seed/3/40/40", activityTitle: "Summer Tech Internship", category: "Internship", status: "Pending", date: "2023-12-01" },

    // Maria Garcia's Activities
    { studentId: "student-2", studentName: "Maria Garcia", studentAvatar: "https://picsum.photos/seed/4/40/40", activityTitle: "Community Cleanup Drive", category: "Volunteering", status: "Approved", date: "2023-10-20" },
    { studentId: "student-2", studentName: "Maria Garcia", studentAvatar: "https://picsum.photos/seed/4/40/40", activityTitle: "Digital Marketing Seminar", category: "Seminar", status: "Rejected", date: "2023-11-05" },

    // Chen Wei's Activities
    { studentId: "student-3", studentName: "Chen Wei", studentAvatar: "https://picsum.photos/seed/5/40/40", activityTitle: "Data Science Certification", category: "Certification", status: "Approved", date: "2023-09-30" },
    { studentId: "student-3", studentName: "Chen Wei", studentAvatar: "https://picsum.photos/seed/5/40/40", activityTitle: "National Tech Conference", category: "Conference", status: "Pending", date: "2023-11-25" },

    // Ben Carter's Activities
    { studentId: "student-4", studentName: "Ben Carter", studentAvatar: "https://picsum.photos/seed/6/40/40", activityTitle: "Startup Pitch Competition", category: "Workshop", status: "Pending", date: "2023-12-05" },

    // Priya Patel's Activities
    { studentId: "student-5", studentName: "Priya Patel", studentAvatar: "https://picsum.photos/seed/7/40/40", activityTitle: "Advanced Java Certification", category: "Certification", status: "Approved", date: "2023-11-10" },
];


export default function SeedDatabase() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeed = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to seed the database.",
        variant: "destructive",
      });
      return;
    }
    setIsSeeding(true);

    try {
      const batch = writeBatch(db);

      // Seed Students
      studentsData.forEach((student) => {
        const studentRef = doc(db, "students", `${user.uid}-${student.id}`);
        batch.set(studentRef, {
            id: `${user.uid}-${student.id}`,
            adminId: user.uid,
            name: student.name,
            email: student.email,
            avatarUrl: student.avatarUrl,
            department: student.department,
            year: student.year,
            portfolio: {
                summary: student.summary,
                activities: []
            },
            createdAt: serverTimestamp(),
        });
      });

      // Seed Activities
      activitiesData.forEach((activity, index) => {
        const activityId = `activity-${Date.now()}-${index}`;
        const activityRef = doc(db, "activities", activityId);
        batch.set(activityRef, {
            id: activityId,
            adminId: user.uid,
            student: {
                id: `${user.uid}-${activity.studentId}`,
                name: activity.studentName,
                avatarUrl: activity.studentAvatar,
            },
            activityTitle: activity.activityTitle,
            category: activity.category,
            status: activity.status,
            date: activity.date,
            studentPerformance: "Good academic standing.",
            historicalData: "Similar activities have been approved in the past."
        });
      });

      await batch.commit();

      toast({
        title: "Database Seeded",
        description: "Sample students and activities have been added.",
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      toast({
        title: "Seeding Failed",
        description: "Could not add sample data to the database. Check the console for errors.",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Card className="max-w-2xl rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
        <CardHeader>
          <CardTitle>Developer Actions</CardTitle>
          <CardDescription>Use these actions to set up your environment for testing.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Click the button below to populate your Firestore database with sample students and activities. This is useful for testing the dashboard, approvals, and analytics pages.
          </p>
          <Button onClick={handleSeed} disabled={isSeeding}>
            {isSeeding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isSeeding ? "Seeding..." : "Seed Database"}
          </Button>
        </CardContent>
      </Card>
  );
}
