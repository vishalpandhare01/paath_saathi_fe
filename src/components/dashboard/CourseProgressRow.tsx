import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import type { CourseStatus, EnrolledCourse } from "@/types/upskill";

export interface CourseProgressRowProps {
  course: EnrolledCourse;
  isLogging: boolean;
  onLogLesson: (courseId: string) => void;
}

const STATUS_CONFIG: Record<
  CourseStatus,
  { label: string; variant: BadgeVariant; barClass: string }
> = {
  completed: {
    label: "Completed",
    variant: "success",
    barClass: "bg-emerald-500",
  },
  on_track: {
    label: "On-Track",
    variant: "info",
    barClass: "bg-indigo-500",
  },
  at_risk: {
    label: "At-Risk",
    variant: "danger",
    barClass: "bg-rose-500",
  },
};

function formatLastActive(course: EnrolledCourse): string {
  if (!course.last_active_at) {
    return "No lessons logged yet";
  }
  const date = new Date(course.last_active_at);
  const formattedDate = Number.isNaN(date.getTime())
    ? course.last_active_at
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

  if (course.days_inactive === 0) {
    return `Last active ${formattedDate} (today)`;
  }
  if (course.days_inactive === 1) {
    return `Last active ${formattedDate} (1 day ago)`;
  }
  return `Last active ${formattedDate} (${course.days_inactive} days ago)`;
}

export function CourseProgressRow({
  course,
  isLogging,
  onLogLesson,
}: CourseProgressRowProps) {
  const statusMeta = STATUS_CONFIG[course.status];
  const isCompleted = course.completed_lessons >= course.total_lessons;
  const clampedPercent = Math.min(100, Math.max(0, course.percent_complete));

  return (
    <article className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-5 transition hover:border-slate-300/90 hover:bg-white">
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
              {course.id}
            </span>
            <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
              {course.title}
            </h3>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {course.skills_taught.map((skill) => (
              <Badge key={skill} variant="neutral">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={isCompleted || isLogging}
          onClick={() => onLogLesson(course.id)}
          className={`inline-flex shrink-0 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition ${
            isCompleted
              ? "cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700"
              : "bg-slate-900 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          }`}
        >
          {isCompleted
            ? "100% Done"
            : isLogging
              ? "Logging..."
              : "Log Lesson (+1)"}
        </button>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            {course.completed_lessons} / {course.total_lessons} lessons
          </span>
          <span className="font-semibold text-slate-900">
            {clampedPercent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={clampedPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${course.title} completion`}
          className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 sm:text-sm">
          <span>{formatLastActive(course)}</span>
          <span>
            Enrolled at {course.center_at_enrollment.name}
            {clampedPercent >= 80 ? " • Skill threshold met (>=80%)" : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
