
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
