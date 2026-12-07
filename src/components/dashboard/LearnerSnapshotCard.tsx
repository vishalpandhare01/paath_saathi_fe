import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { DashboardPayload } from "@/types/upskill";

export interface LearnerSnapshotCardProps {
  dashboard: DashboardPayload;
}

export function LearnerSnapshotCard({ dashboard }: LearnerSnapshotCardProps) {
  const earnedSet = new Set(dashboard.earned_skills);
  const atRiskCount = dashboard.courses.filter(
    (course) => course.status === "at_risk"
  ).length;
  const completedCount = dashboard.courses.filter(
    (course) => course.status === "completed"
  ).length;

  return (
    <Card
      title={dashboard.student.name}
      subtitle={`Center: ${dashboard.student.current_center.name} • Learner ID: ${dashboard.student.id}`}
      actions={
        atRiskCount > 0 ? (
          <Badge variant="danger">{atRiskCount} At-Risk</Badge>
        ) : (
          <Badge variant="success">On Track</Badge>
        )
      }
    >
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Active Days (7d)
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {dashboard.active_days_last_7}
            <span className="text-sm font-normal text-slate-400"> / 7</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Earned Skills
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {dashboard.earned_skills.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 sm:p-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Completed
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {completedCount}
            <span className="text-sm font-normal text-slate-400">
              {" "}
              / {dashboard.courses.length}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase sm:text-sm">
            Learning Goals
          </h3>
          {dashboard.goals.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              No target skills set.
            </p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {dashboard.goals.map((goal) => {
                const isEarned = earnedSet.has(goal);
                return (
                  <Badge
                    key={goal}
                    variant={isEarned ? "success" : "info"}
                  >
                    {goal}
                    {isEarned ? " ✓" : ""}
                  </Badge>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase sm:text-sm">
              Earned Skills (&ge; 80% course)
            </h3>
          </div>
          {dashboard.earned_skills.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              Reach 80% completion in any enrolled course to earn your first
              skill.
            </p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {dashboard.earned_skills.map((skill) => (
                <Badge key={skill} variant="success">
                  {skill}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
