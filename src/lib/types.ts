

export type Activity = {
  id: string;
  student: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  uid: string;
  activityTitle: string;
  category: string;
  type: string;
  date: string;
  description: string;
  status: "Verified" | "Not-Verified";
  proofUrl?: string;
  keywords?: string[];
  image?: string;
  noOfAttendees?: number;
};

export type Student = {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  interests: string[];
  phone: string;
  portfolio?: {
    activities: Activity[];
  };
};

export type Badge = {
    id: string;
    adminId: string;
    name:string;
    description: string;
    icon: "Star" | "Award" | "Trophy";
};

export type AwardedBadge = {
    id: string;
    badge: {
        id: string;
        name: string;
        description: string;
        icon: "Star" | "Award" | "Trophy";
    };
    studentId: string;
    adminId: string;
    awardedAt: string | number;
};

export type GpaData = {
    [key: `sem-${number}`]: number;
    gpa: number;
    email: string;
}

export type AttendanceData = {
    name: string;
    email: string;
    avg_percentage: number;
    [key: `sub${number}`]: number | string;
}

export type Event = {
  id: string;
  type: string;
  title: string;
  date: string;
  description: string;
  keywords: string[];
  noOfAttendees: number;
  image: string;
};
