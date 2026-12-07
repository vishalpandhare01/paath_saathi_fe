"use client";

import { useCallback, useEffect, useState } from "react";
import { LearnerSnapshotCard } from "@/components/dashboard/LearnerSnapshotCard";
import { MyCoursesList } from "@/components/dashboard/MyCoursesList";
import { RecommendNextCard } from "@/components/dashboard/RecommendNextCard";
import { TopControlBar } from "@/components/dashboard/TopControlBar";
import { TransferCenterModalOrBar } from "@/components/dashboard/TransferCenterModalOrBar";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { DEFAULT_AS_OF_TIMESTAMP } from "@/lib/api/config";
import {
  enrollStudentInCourse,
  fetchStudentDashboard,
  fetchStudents,
  logCourseLesson,
  transferStudentCenter,
} from "@/lib/api/upskill";
import {
  ApiError,
  type CenterSummary,
  type CoachOption,
  type DashboardPayload,
  type StudentSummary,
} from "@/types/upskill";

const COACH_OPTIONS: CoachOption[] = [
  {
    id: "coach1",
    name: "Ananya Verma",
    centerId: "hyd",
    centerName: "Hyderabad",
  },
  {
    id: "coach2",
    name: "Vikram Rao",
    centerId: "blr",
    centerName: "Bengaluru",
  },
];

const CENTER_OPTIONS: CenterSummary[] = [
  { id: "hyd", code: "hyderabad", name: "Hyderabad" },
  { id: "blr", code: "bengaluru", name: "Bengaluru" },
];

function formatErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const missing = error.details?.missing_prerequisites;
    if (Array.isArray(missing) && missing.length > 0) {
      const names = missing
        .map(
          (item) =>
            `${item.title} (${item.completed_lessons}/${item.total_lessons})`
        )
        .join(", ");
      return `${error.message} Missing: ${names}`;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "An unexpected error occurred.";
}

export function UpskillDashboard() {
  const [selectedCoachId, setSelectedCoachId] = useState<string>("");
  const [useSeededAsOf, setUseSeededAsOf] = useState<boolean>(
    Boolean(DEFAULT_AS_OF_TIMESTAMP)
  );
  const [studentsReloadTick, setStudentsReloadTick] = useState<number>(0);
  const [dashboardReloadTick, setDashboardReloadTick] = useState<number>(0);

  const activeAsOf = useSeededAsOf
    ? DEFAULT_AS_OF_TIMESTAMP || undefined
    : undefined;

  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);

  const [isLoadingStudents, setIsLoadingStudents] = useState<boolean>(true);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);
  const [isEnrolling, setIsEnrolling] = useState<boolean>(false);
  const [loggingCourseId, setLoggingCourseId] = useState<string | null>(null);
  const [isTransferring, setIsTransferring] = useState<boolean>(false);

  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchStudents({
      coachId: selectedCoachId || undefined,
      asOf: activeAsOf,
      signal: controller.signal,
    })
      .then((list) => {
        if (!active) return;
        setLoadError(null);
        setStudents(list);
        setSelectedStudentId((prev) => {
          const nextId =
            prev && list.some((s) => s.id === prev)
              ? prev
              : (list[0]?.id ?? null);
          if (nextId) {
            setIsLoadingDashboard(true);
          } else {
            setIsLoadingDashboard(false);
            setDashboard(null);
          }
          return nextId;
        });
      })
      .catch((err) => {
        if (!active || (err instanceof Error && err.name === "AbortError")) {
          return;
        }
        setLoadError(formatErrorMessage(err));
        setStudents([]);
        setSelectedStudentId(null);
        setDashboard(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoadingStudents(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedCoachId, activeAsOf, studentsReloadTick]);

  useEffect(() => {
    if (!selectedStudentId) {
      return;
    }
    const controller = new AbortController();
    let active = true;

    fetchStudentDashboard(selectedStudentId, {
      coachId: selectedCoachId || undefined,
      asOf: activeAsOf,
      signal: controller.signal,
    })
      .then((payload) => {
        if (!active) return;
        setLoadError(null);
        setDashboard(payload);
      })
      .catch((err) => {
        if (!active || (err instanceof Error && err.name === "AbortError")) {
          return;
        }
        setLoadError(formatErrorMessage(err));
        setDashboard(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoadingDashboard(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedStudentId, selectedCoachId, activeAsOf, dashboardReloadTick]);

  const refreshStudentsQuietly = useCallback(async () => {
    try {
      const list = await fetchStudents({
        coachId: selectedCoachId || undefined,
        asOf: activeAsOf,
      });
      setStudents(list);
      setSelectedStudentId((prev) => {
        if (prev && list.some((s) => s.id === prev)) {
          return prev;
        }
        return list[0]?.id ?? null;
      });
      if (list.length === 0) {
        setDashboard(null);
      }
    } catch {
      // Primary action already succeeded; keep dashboard state intact.
    }
  }, [selectedCoachId, activeAsOf]);

  const handleCoachChange = (coachId: string) => {
    setNotice(null);
    setActionError(null);
    setLoadError(null);
    setIsLoadingStudents(true);
    setSelectedCoachId(coachId);
  };

  const handleStudentSelect = (studentId: string) => {
    setNotice(null);
    setActionError(null);
    setLoadError(null);
    if (studentId !== selectedStudentId) {
      setIsLoadingDashboard(true);
      setSelectedStudentId(studentId);
    }
  };

  const handleToggleAsOf = (next: boolean) => {
    setNotice(null);
    setLoadError(null);
    setIsLoadingStudents(true);
    if (selectedStudentId) {
      setIsLoadingDashboard(true);
    }
    setUseSeededAsOf(next);
  };

  const handleEnroll = async (courseId: string) => {
    if (!selectedStudentId) return;
    setIsEnrolling(true);
    setActionError(null);
    setNotice(null);

    try {
      const updated = await enrollStudentInCourse(
        selectedStudentId,
        courseId,
        activeAsOf,
        selectedCoachId || undefined
      );
      setDashboard(updated);
      setNotice(`Enrolled in ${courseId.toUpperCase()} successfully.`);
      await refreshStudentsQuietly();
    } catch (err) {
      setActionError(formatErrorMessage(err));
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleLogLesson = async (courseId: string) => {
    if (!selectedStudentId) return;
    setLoggingCourseId(courseId);
    setActionError(null);
    setNotice(null);

    try {
      const updated = await logCourseLesson(
        selectedStudentId,
        courseId,
        activeAsOf,
        selectedCoachId || undefined
      );
      setDashboard(updated);
      await refreshStudentsQuietly();
    } catch (err) {
      setActionError(formatErrorMessage(err));
    } finally {
      setLoggingCourseId(null);
    }
  };

  const handleTransferCenter = async (centerId: string) => {
    if (!selectedStudentId || !dashboard) return;
    setIsTransferring(true);
    setActionError(null);
    setNotice(null);

    const movedName = dashboard.student.name;
    const targetLabel =
      CENTER_OPTIONS.find((c) => c.id === centerId)?.name ?? centerId;

    try {
      const updated = await transferStudentCenter(
        selectedStudentId,
        centerId,
        activeAsOf,
        selectedCoachId || undefined
      );

      if (selectedCoachId) {
        setNotice(
          `Transferred ${movedName} to ${targetLabel}. Their goals, earned skills, and progress are preserved and now scoped to ${targetLabel}.`
        );
        await refreshStudentsQuietly();
      } else {
        setDashboard(updated);
        setNotice(
          `Transferred ${movedName} to ${targetLabel} with all goals, skills, and enrollments preserved.`
        );
        await refreshStudentsQuietly();
      }
    } catch (err) {
      setActionError(formatErrorMessage(err));
    } finally {
      setIsTransferring(false);
    }
  };

  const handleRetry = () => {
    setLoadError(null);
    if (students.length === 0) {
      setIsLoadingStudents(true);
      setStudentsReloadTick((t) => t + 1);
    } else if (selectedStudentId) {
      setIsLoadingDashboard(true);
      setDashboardReloadTick((t) => t + 1);
    }
  };

  const seededAsOfLabel = DEFAULT_AS_OF_TIMESTAMP
    ? DEFAULT_AS_OF_TIMESTAMP.slice(0, 10)
    : "Live";

  return (
    <div className="min-h-screen bg-slate-100/75 text-slate-900">
      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 sm:px-8 sm:py-8">
        <TopControlBar
          coaches={COACH_OPTIONS}
          selectedCoachId={selectedCoachId}
          onCoachChange={handleCoachChange}
          students={students}
          selectedStudentId={selectedStudentId}
          onStudentSelect={handleStudentSelect}
          isLoadingStudents={isLoadingStudents}
          useSeededAsOf={useSeededAsOf}
          seededAsOfLabel={seededAsOfLabel}
          onToggleAsOf={handleToggleAsOf}
        />

        {loadError ? (
          <ErrorBanner
            title="Could not load dashboard data"
            message={loadError}
            onRetry={handleRetry}
          />
        ) : null}

        {actionError ? (
          <ErrorBanner
            title="Action could not be completed"
            message={actionError}
            onDismiss={() => setActionError(null)}
          />
        ) : null}

        {notice ? (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-900"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 rounded-lg px-3 py-1 text-sm text-emerald-700 hover:bg-emerald-100"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {isLoadingStudents || (isLoadingDashboard && !dashboard) ? (
          <DashboardSkeleton />
        ) : !dashboard ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              No learner selected
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Choose a learner above or switch the coach filter to view progress.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <LearnerSnapshotCard dashboard={dashboard} />
              <RecommendNextCard
                recommended={dashboard.recommended_next}
                isEnrolling={isEnrolling}
                onEnroll={handleEnroll}
              />
              <TransferCenterModalOrBar
                studentName={dashboard.student.name}
                currentCenter={dashboard.student.current_center}
                centers={CENTER_OPTIONS}
                isTransferring={isTransferring}
                onTransfer={handleTransferCenter}
              />
            </div>

            <div className="lg:col-span-7">
              <MyCoursesList
                courses={dashboard.courses}
                loggingCourseId={loggingCourseId}
                onLogLesson={handleLogLesson}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
