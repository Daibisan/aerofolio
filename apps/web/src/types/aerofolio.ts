export type Language = 'id' | 'en';
export type UserRole = 'student' | 'admin' | null;
export type ActiveShell = 'public' | 'student' | 'admin' | 'portfolio';
export type StudentPage =
  | 'dashboard'
  | 'achievements'
  | 'organizations'
  | 'trainings'
  | 'community'
  | 'profile';
export type AdminPage = 'dashboard' | 'verifications';

export type AchievementStatus = 'terverifikasi' | 'menunggu' | 'ditolak';
export type AchievementCategory = 'Akademik' | 'Non-akademik';

export interface StudentPortfolio {
  nim: string;
  name: string;
  prodi: string;
  ttl?: string;
  email?: string;
  hasPhoto: boolean;
  photoUrl: string;
  avatarSvg: string;
  orbGradient: string;
  verifiedCount: number;
  isPublic: boolean;
  bio: string;
  highlight: string;
}

export interface StudentProfileState {
  name: string;
  nim: string;
  prodi: string;
  ttl: string;
  email: string;
  bio: string;
  hasPhoto: boolean;
  photoUrl: string;
  avatarSvg: string;
  isPublic: boolean;
}

export interface Achievement {
  id: string;
  studentName: string;
  nim: string;
  prodi: string;
  title: string;
  category: AchievementCategory;
  level: string;
  organizer: string;
  year: string;
  rank: string;
  status: AchievementStatus;
  rejectionReason: string;
  files: string[];
}

export interface OrganizationItem {
  id?: string;
  name: string;
  role: string;
  period: string;
  startYear?: string;
  endYear?: string;
  isCurrent?: boolean;
  desc: string;
  hasCert: boolean;
  certFile: string;
  files?: string[];
}

export interface TrainingItem {
  id?: string;
  title: string;
  organizer: string;
  membershipPeriod?: string;
  startDate?: string;
  endDate?: string;
  date: string;
  certFile: string;
  files?: string[];
}

export interface CommunityServiceItem {
  id?: string;
  title: string;
  eventDate?: string;
  startDate?: string;
  endDate?: string;
  date: string;
  desc?: string;
  files: string[];
}

export interface AdminActivityLog {
  id: string;
  time: string;
  admin: string;
  action: 'verified' | 'rejected' | 'export';
  targetStudent: string;
  detail: string;
}