"use client";

import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CoachOption, StudentSummary } from "@/types/upskill";

export interface TopControlBarProps {
  coaches: CoachOption[];
  selectedCoachId: string;
  onCoachChange: (coachId: string) => void;
  students: StudentSummary[];
  selectedStudentId: string | null;
  onStudentSelect: (studentId: string) => void;
  isLoadingStudents: boolean;
  useSeededAsOf: boolean;
  seededAsOfLabel: string;
  onToggleAsOf: (useSeeded: boolean) => void;
}

export function TopControlBar({
  coaches,
  selectedCoachId,
  onCoachChange,
  students,
  selectedStudentId,
  onStudentSelect,
  isLoadingStudents,
  useSeededAsOf,
  seededAsOfLabel,
  onToggleAsOf,
}: TopControlBarProps) {
  return (
    <header className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-base font-bold text-white">
              U
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Upskill
              </h1>
              <p className="text-sm text-slate-500">
                Single-Screen Coach &amp; Learner Progress Dashboard
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-2.5">
            <label
              htmlFor="coach-scope-select"
              className="text-sm font-medium whitespace-nowrap text-slate-600"
            >
              Coach View:
            </label>
            <select
              id="coach-scope-select"
              value={selectedCoachId}
              onChange={(event) => onCoachChange(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none sm:w-auto"
            >
              <option value="">All Centers (Org View)</option>
              {coaches.map((coach) => (
                <option key={coach.id} value={coach.id}>
                  {coach.name} ({coach.centerName})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onToggleAsOf(!useSeededAsOf)}
            title="Toggle between seeded 2026 reference timestamp and live clock"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                useSeededAsOf ? "bg-indigo-500" : "bg-emerald-500"
              }`}
            />
            {useSeededAsOf ? `Demo Date: ${seededAsOfLabel}` : "Live Clock"}
          </button>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase sm:text-sm">
            Learners
          </span>
          <span className="text-xs text-slate-400 sm:text-sm">
            Dot indicates at-risk (&gt;3d inactive)
          </span>
        </div>

        {isLoadingStudents ? (
          <div className="flex flex-wrap gap-2.5">
            <Skeleton className="h-11 w-48 rounded-xl" />
            <Skeleton className="h-11 w-48 rounded-xl" />
            <Skeleton className="h-11 w-48 rounded-xl" />
          </div>
        ) : students.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
            No learners are currently assigned to this center.
          </div>
        ) : (
          <div
            role="tablist"
            aria-label="Learner selector"
            className="flex flex-wrap gap-2.5"
          >
            {students.map((student) => {
              const isSelected = student.id === selectedStudentId;
              return (
                <button
                  key={student.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onStudentSelect(student.id)}
                  className={`group inline-flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${
                    isSelected
                      ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    aria-label={
                      student.has_at_risk_course
                        ? "Has at-risk course"
                        : "All courses on track"
                    }
                    title={
                      student.has_at_risk_course
                        ? `${student.at_risk_count} at-risk course(s)`
                        : "On track"
                    }
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      student.has_at_risk_course
                        ? "bg-rose-500"
                        : "bg-emerald-500"
                    }`}
                  />
                  <span className="font-semibold">{student.name}</span>
                  <Badge
                    variant={isSelected ? "neutral" : "info"}
                    className={
                      isSelected
                        ? "bg-white/15 text-white ring-white/20"
                        : ""
                    }
                  >
                    {student.current_center.name}
                  </Badge>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
}
