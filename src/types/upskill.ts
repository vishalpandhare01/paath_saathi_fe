export type CourseStatus = "completed" | "on_track" | "at_risk";

export interface CenterSummary {
  id: string;
  code: string;
  name: string;
}

export interface CoachOption {
  id: string;
  name: string;
  centerId: string;
  centerName: string;
}

export interface StudentSummary {
  id: string;
  name: string;
  current_center: CenterSummary;
  goals: string[];
  has_at_risk_course: boolean;
  at_risk_count: number;
  active_days_last_7: number;
}

export interface EnrolledCourse {
  id: string;
  title: string;
  skills_taught: string[];
  prerequisites: string[];
  enrolled_at: string;
  center_at_enrollment: CenterSummary;
  completed_lessons: number;
  total_lessons: number;
  percent_complete: number;
  last_active_at: string | null;
  days_inactive: number;
  status: CourseStatus;
}

export interface RecommendedCourse {
  id: string;
  title: string;
  reason: string;
  matched_goals: string[];
}

export interface DashboardPayload {
  as_of: string;
  student: {
    id: string;
    name: string;
    current_center: CenterSummary;
  };
  goals: string[];
  earned_skills: string[];
  active_days_last_7: number;
  courses: EnrolledCourse[];
  recommended_next: RecommendedCourse | null;
}

export interface MissingPrerequisite {
  id: string;
  title: string;
  completed_lessons: number;
  total_lessons: number;
}

export interface ApiErrorDetails {
  detail?: string;
  missing_prerequisites?: MissingPrerequisite[];
  [key: string]: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly details?: ApiErrorDetails;

  constructor(status: number, message: string, details?: ApiErrorDetails) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}
