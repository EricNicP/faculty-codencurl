
export const dashboardCardsData = [
  {
    title: 'Pending Approvals',
    valueKey: 'pending',
    description: 'Activities awaiting your review',
    icon: 'approvals',
    link: '/approvals',
  },
  {
    title: 'Total Students',
    valueKey: 'students',
    description: 'Across all your departments',
    icon: 'students',
    link: '/portfolios',
  },
  {
    title: 'Activities Logged',
    valueKey: 'total',
    description: 'All activities this semester',
    icon: 'activities',
    link: '/analytics',
  },
  {
    title: 'Approved Activities',
    valueKey: 'approved',
    description: 'For NAAC/NIRF reports',
    icon: 'portfolios',
    link: '/portfolios',
  },
];

export const monthlyParticipationDataTemplate = [
  { month: 'Jan', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Feb', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Mar', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Apr', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'May', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Jun', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Jul', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Aug', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Sep', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Oct', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Nov', participants: 0, submissions: 0, approved: 0, pending: 0 },
  { month: 'Dec', participants: 0, submissions: 0, approved: 0, pending: 0 },
];

export const activityTypeDataTemplate = [
    { name: 'Conferences', value: 0, color: 'hsl(var(--chart-1))' },
    { name: 'Workshops', value: 0, color: 'hsl(var(--chart-2))' },
    { name: 'Internships', value: 0, color: 'hsl(var(--chart-3))' },
    { name: 'Volunteering', value: 0, color: 'hsl(var(--chart-4))' },
    { name: 'Certifications', value: 0, color: 'hsl(var(--chart-5))' },
    { name: 'Seminar', value: 0, color: 'hsl(var(--chart-1))' },
];
