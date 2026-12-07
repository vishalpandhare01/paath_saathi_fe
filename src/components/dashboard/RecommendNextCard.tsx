import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { RecommendedCourse } from "@/types/upskill";

export interface RecommendNextCardProps {
  recommended: RecommendedCourse | null;
  isEnrolling: boolean;
  onEnroll: (courseId: string) => void;
}

export function RecommendNextCard({
  recommended,
  isEnrolling,
  onEnroll,
}: RecommendNextCardProps) {
  return (
    <Card
      title="Recommend Next"
      subtitle="Top goal-aligned course with all prerequisites completed"
    >
      {recommended ? (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="info">{recommended.id.toUpperCase()}</Badge>
                <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
                  {recommended.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {recommended.reason}
              </p>
              {recommended.matched_goals.length > 0 ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 sm:text-sm">
                    Matches goals:
                  </span>
                  {recommended.matched_goals.map((goal) => (
                    <Badge key={goal} variant="neutral">
                      {goal}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              disabled={isEnrolling}
              onClick={() => onEnroll(recommended.id)}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEnrolling ? "Enrolling..." : "Enroll"}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-7 text-center">
          <p className="text-base font-medium text-slate-700">
            No new eligible courses right now
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Complete remaining prerequisites or log lessons on active courses to
            unlock the next recommendation.
          </p>
        </div>
      )}
    </Card>
  );
}
