export type TargetType = 'doctor' | 'hospital' | 'college';

export type BookmarkItemType = TargetType | 'archive';

export type Division =
  | 'Dhaka'
  | 'Chattogram'
  | 'Rajshahi'
  | 'Khulna'
  | 'Sylhet'
  | 'Barishal'
  | 'Rangpur'
  | 'Mymensingh';

export type VisitType = 'OPD' | 'Emergency' | 'Inpatient' | 'Chamber' | 'Diagnostic' | 'Academic';

export interface MedicalInstitution {
  id: string;
  name: string;
  shortName: string;
  category: 'college' | 'hospital';
  ownership: 'Public' | 'Autonomous' | 'Military' | 'Private Corporate' | 'Non-Profit Trust';
  rank: number;
  division: Division;
  city: string;
  address: string;
  established: number;
  beds: number;
  mbbsSeats?: number;
  hotline?: string;
  accreditation: string;
  specialties: string[];
  summary: string;
  historicalNote: string;
  notableAchievements: string[];
  baseRating: number;
  baseReviewCount: number;
  consultationFeeRange: string;
  image?: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  title: string;
  specialty: string;
  degrees: string;
  primaryInstitutionId: string;
  primaryInstitutionName: string;
  chamberLocation: string;
  division: Division;
  rank: number;
  yearsExperience: number;
  consultationFeeBDT: string;
  chamberHours: string;
  languages: string[];
  focusAreas: string[];
  bio: string;
  baseRating: number;
  baseReviewCount: number;
  isHistoricalPioneer?: boolean;
  lifespan?: string;
}

export interface ArchiveMilestone {
  id: string;
  accessionNumber: string;
  year: number;
  era:
    | 'Colonial Foundations (1858–1946)'
    | 'Post-Partition & Science (1947–1971)'
    | 'Nation Building & Policy (1972–1999)'
    | 'Modern Tertiary Era (2000–Present)';
  title: string;
  subtitle: string;
  location: string;
  keyFigures: string[];
  institution: string;
  impactMetric: string;
  summary: string;
  narrative: string;
  sourceNote: string;
  image?: string;
  tags: string[];
}

export interface PatientReview {
  id: string;
  targetType: TargetType;
  targetId: string;
  targetName: string;
  authorId: string;
  authorName: string;
  rating: number;
  waitTimeRating: number;
  communicationRating: number;
  title: string;
  comment: string;
  visitDate: string;
  department: string;
  visitType: VisitType;
  helpfulCount: number;
  verifiedPatient: boolean;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
  isSeededReference?: boolean;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  itemType: BookmarkItemType;
  itemId: string;
  itemTitle: string;
}
