import { apiRequest } from "./client";
import type { DashboardPayload, StudentSummary } from "@/types/upskill";

export interface FetchStudentsParams {
  coachId?: string;
  centerId?: string;
  asOf?: string;
  signal?: AbortSignal;
}

export interface FetchDashboardParams {
  coachId?: string;
  asOf?: string;
  signal?: AbortSignal;
}

export async function fetchStudents(
  params?: FetchStudentsParams
): Promise<StudentSummary[]> {
  const students = await apiRequest<StudentSummary[]>("/students/", {
    coachId: params?.coachId,
    asOf: params?.asOf,
    signal: params?.signal,
  });

  if (params?.centerId) {
    return students.filter(
      (student) =>
        student.current_center.id === params.centerId ||
        student.current_center.code === params.centerId
    );
  }

  return students;
}

export async function fetchStudentDashboard(
  studentId: string,
  params?: FetchDashboardParams
): Promise<DashboardPayload> {
  return apiRequest<DashboardPayload>(
    `/students/${encodeURIComponent(studentId)}/dashboard/`,
    {
      coachId: params?.coachId,
      asOf: params?.asOf,
      signal: params?.signal,
    }
  );
}

export async function enrollStudentInCourse(
  studentId: string,
  courseId: string,
  asOf?: string,
  coachId?: string
): Promise<DashboardPayload> {
  return apiRequest<DashboardPayload>(
    `/students/${encodeURIComponent(studentId)}/enroll/`,
    {
      method: "POST",
      body: { course_id: courseId },
      asOf,
      coachId,
    }
  );
}

export async function logCourseLesson(
  studentId: string,
  courseId: string,
  asOf?: string,
  coachId?: string
): Promise<DashboardPayload> {
  return apiRequest<DashboardPayload>(
    `/students/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseId)}/log-lesson/`,
    {
      method: "POST",
      body: { lessons: 1 },
      asOf,
      coachId,
    }
  );
}

export async function transferStudentCenter(
  studentId: string,
  centerId: string,
  asOf?: string,
  coachId?: string
): Promise<DashboardPayload> {
  return apiRequest<DashboardPayload>(
    `/students/${encodeURIComponent(studentId)}/transfer-center/`,
    {
      method: "POST",
      body: { center_id: centerId },
      asOf,
      coachId,
    }
  );
}
