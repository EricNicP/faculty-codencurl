
export type Activity = {
  id: string;
  student: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  adminId: string;
  activityTitle: string;
  category:
    | "Seminar"
    | "Certification"
    | "Internship"
    | "Workshop"
    | "Volunteering"
    | "Conference";
  date: string;
  status: "Pending" | "Approved" | "Rejected";
  proofUrl?: string;
  studentPerformance?: string;
  historicalData?: string;
};

export type Student = {
  id: string;
  adminId: string;
  name: string;
  avatarUrl: string;
  email: string;
  department: string;
  year: number;
  portfolio: {
    activities: Activity[];
    summary: string;
    awardedBadges?: AwardedBadge[];
  };
};

export type Badge = {
    id: string;
    adminId: string;
    name: string;
    description: string;
    icon: "Star" | "Award" | "Trophy";
};

export type AwardedBadge = {
    id: string;
    badge: Badge;
    studentId: string;
    awardedAt: string;
};
