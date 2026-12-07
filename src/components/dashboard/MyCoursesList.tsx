import { Card } from "@/components/ui/Card";
import { CourseProgressRow } from "./CourseProgressRow";
import type { EnrolledCourse } from "@/types/upskill";

export interface MyCoursesListProps {
  courses: EnrolledCourse[];
  loggingCourseId: string | null;
  onLogLesson: (courseId: string) => void;
}

export function MyCoursesList({
  courses,
  loggingCourseId,
  onLogLesson,
}: MyCoursesListProps) {
  return (
    <Card
      title="My Courses"
      subtitle={`${courses.length} enrolled course${courses.length === 1 ? "" : "s"} • 80% unlocks skills, >3 days inactive triggers At-Risk`}
    >
      {courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-10 text-center">
          <p className="text-base font-medium text-slate-700">
            No enrolled courses yet
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Use the Recommend Next card to enroll this learner in an eligible
            course.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <CourseProgressRow
              key={course.id}
              course={course}
              isLogging={loggingCourseId === course.id}
              onLogLesson={onLogLesson}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
