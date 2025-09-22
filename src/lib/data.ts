import type { Activity, Student } from './types';

export const dashboardCardsData = [
  {
    title: 'Pending Approvals',
    value: '12',
    description: '+5 from last week',
    icon: 'approvals',
    link: '/approvals',
  },
  {
    title: 'Total Students',
    value: '235',
    description: 'Across all departments',
    icon: 'students',
    link: '/portfolios',
  },
  {
    title: 'Activities Logged',
    value: '1,234',
    description: '+150 this month',
    icon: 'activities',
    link: '/analytics',
  },
  {
    title: 'Portfolios Generated',
    value: '189',
    description: 'Ready for NAAC/NIRF',
    icon: 'portfolios',
    link: '/portfolios',
  },
];

export const monthlyParticipationData = [
  { month: 'Jan', participants: 186, submissions: 186, approved: 150, pending: 20 },
  { month: 'Feb', participants: 305, submissions: 305, approved: 250, pending: 35 },
  { month: 'Mar', participants: 237, submissions: 237, approved: 200, pending: 25 },
  { month: 'Apr', participants: 273, submissions: 273, approved: 220, pending: 40 },
  { month: 'May', participants: 209, submissions: 209, approved: 180, pending: 15 },
  { month: 'Jun', participants: 214, submissions: 214, approved: 190, pending: 12 },
];

export const activityTypeData = [
    { name: 'Conferences', value: 400, color: 'hsl(var(--chart-1))' },
    { name: 'Workshops', value: 300, color: 'hsl(var(--chart-2))' },
    { name: 'Internships', value: 200, color: 'hsl(var(--chart-3))' },
    { name: 'Volunteering', value: 278, color: 'hsl(var(--chart-4))' },
    { name: 'Certifications', value: 189, color: 'hsl(var(--chart-5))' },
];

export const recentActivities: Activity[] = [
  {
    student: { name: 'Liam Johnson', avatarUrl: 'https://picsum.photos/seed/3/40/40' },
    activityTitle: 'AI in Modern Business',
    category: 'Seminar',
    date: '2024-05-20',
    status: 'Pending',
  },
  {
    student: { name: 'Olivia Smith', avatarUrl: 'https://picsum.photos/seed/4/40/40' },
    activityTitle: 'Data Science Bootcamp',
    category: 'Certification',
    date: '2024-05-19',
    status: 'Approved',
  },
  {
    student: { name: 'Noah Williams', avatarUrl: 'https://picsum.photos/seed/5/40/40' },
    activityTitle: 'React Conf 2024',
    category: 'Conference',
    date: '2024-05-18',
    status: 'Approved',
  },
    {
    student: { name: 'Emma Brown', avatarUrl: 'https://picsum.photos/seed/6/40/40' },
    activityTitle: 'Community Garden Project',
    category: 'Volunteering',
    date: '2024-05-17',
    status: 'Pending',
  },
    {
    student: { name: 'James Jones', avatarUrl: 'https://picsum.photos/seed/7/40/40' },
    activityTitle: 'Software Engineering Intern',
    category: 'Internship',
    date: '2024-05-16',
    status: 'Rejected',
  },
];

export const allActivities: Activity[] = [
  ...recentActivities,
  {
    student: { name: 'Sophia Davis', avatarUrl: 'https://picsum.photos/seed/8/40/40' },
    activityTitle: 'Advanced CSS Workshop',
    category: 'Workshop',
    date: '2024-05-15',
    status: 'Approved',
    studentPerformance: 'Excellent academic record, consistently high grades in design courses.',
    historicalData: 'Has successfully completed 3 other design workshops this semester.',
  },
  {
    student: { name: 'Benjamin Miller', avatarUrl: 'https://picsum.photos/seed/9/40/40' },
    activityTitle: 'Google Cloud Certification',
    category: 'Certification',
    date: '2024-05-14',
    status: 'Pending',
    studentPerformance: 'Average student, has struggled with some technical courses.',
    historicalData: 'This is the first certification attempt. Previous workshop submissions were approved.',
  },
];

export const students: Student[] = [
    {
        id: '1',
        name: 'Olivia Smith',
        avatarUrl: 'https://picsum.photos/seed/4/64/64',
        email: 'olivia.smith@university.edu',
        portfolio: {
            summary: 'A dedicated and motivated student with a passion for data science and web development. Proven ability to learn quickly and apply new technologies to solve real-world problems. Seeking to leverage academic knowledge in a professional environment.',
            activities: allActivities.filter(a => a.student.name === 'Olivia Smith'),
        },
    },
    {
        id: '2',
        name: 'Liam Johnson',
        avatarUrl: 'https://picsum.photos/seed/3/64/64',
        email: 'liam.johnson@university.edu',
        portfolio: {
            summary: 'An aspiring business analyst with a strong interest in the intersection of technology and business strategy. Experienced in public speaking and project management through various academic seminars and group projects.',
            activities: allActivities.filter(a => a.student.name === 'Liam Johnson'),
        },
    },
];
