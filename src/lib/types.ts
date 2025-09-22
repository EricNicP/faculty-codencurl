export type Activity = {
  student: {
    name: string;
    avatarUrl: string;
  };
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
  name: string;
  avatarUrl: string;
  email: string;
  portfolio: {
    activities: Activity[];
    summary: string;
  };
};
