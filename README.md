# Upskill — Frontend Dashboard

A mobile-first, single-screen internal learning dashboard built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, backed by the Upskill Django REST Framework API.

---

## 1. Setup & Run Instructions

Ensure the Django backend (`paath_saathi_be/`) is migrated, seeded, and running on port `8000`.

```bash
cd paath_saathi_fe

# 1. Install dependencies
npm install

# 2. Configure environment variables (optional — defaults are built in)
cp .env.local.example .env.local

# 3. Start the Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://127.0.0.1:8000/api` | Base URL for all API calls in `src/lib/api/config.ts`. |
| `NEXT_PUBLIC_AS_OF_TIMESTAMP` | `2026-10-06T12:00:00+05:30` | Reference timestamp passed as `?as_of=` so seeded 2026 timestamps and `> 3 days` at-risk rules evaluate deterministically out of the box. Set to `""` (or toggle **Live Clock** in the header) to use current server time. |

### Quality Checks

```bash
npm run lint
npm run build
```

---

## 2. Component & API Architecture

No component calls `fetch` directly with hardcoded URLs; all HTTP communication flows through a typed client layer:

```text
src/
├── types/
│   └── upskill.ts                 # StudentSummary, DashboardPayload, EnrolledCourse,
│                                  # RecommendedCourse, CourseStatus, ApiError
├── lib/api/
│   ├── config.ts                  # Reads NEXT_PUBLIC_API_BASE_URL & DEFAULT_AS_OF_TIMESTAMP
│   ├── client.ts                  # Generic apiRequest<T>(), X-Coach-Id header, ?as_of=, ApiError
│   └── upskill.ts                 # fetchStudents, fetchStudentDashboard, enrollStudentInCourse,
│                                  # logCourseLesson, transferStudentCenter
├── components/ui/
│   ├── Badge.tsx                  # Pill variants: neutral, success, warning, danger, info
│   ├── Card.tsx                   # Consistent card surface with header/subtitle/actions
│   ├── Skeleton.tsx               # Reusable loading skeleton blocks & DashboardSkeleton
│   └── ErrorBanner.tsx            # Inline error banner with Retry / Dismiss actions
├── components/dashboard/
│   ├── TopControlBar.tsx          # App title, Coach center filter, Demo/Live clock toggle,
│   │                              # Student Picker with center badge & at-risk dot
│   ├── LearnerSnapshotCard.tsx    # Active Days (7d), Goals chips, Earned Skills (>=80% courses)
│   ├── RecommendNextCard.tsx      # Single top eligible course + Enroll button + empty state
│   ├── MyCoursesList.tsx          # Enrolled courses container + empty state
│   ├── CourseProgressRow.tsx      # Progress bar, lessons count/%, status badge, Log Lesson (+1)
│   ├── TransferCenterModalOrBar.tsx # Inline center transfer control preserving progress
│   └── UpskillDashboard.tsx       # Stateful orchestrator syncing mutations without reload
└── app/
    ├── layout.tsx                 # Root metadata & typography
    ├── globals.css                # Tailwind CSS v4 theme setup
    └── page.tsx                   # Single-screen "/" entry point
```

---

## 3. Single-Screen Product Design (Why No Catalog)

Upskill intentionally avoids a multi-page router, navigation sidebar, bottom tab bar, or full course catalog:

- **Coach & Learner Alignment on One Screen:** Coaches and learners share one operational view—goals, earned skills (`>= 80%`), 7-day consistency, at-risk flags (`> 3 days` inactive), and enrolled courses sit together without context switching.
- **Guided Next Step Instead of Browsing:** Rather than exposing an unguided catalog, `RecommendNextCard` surfaces only the single highest-ranked eligible course (all prerequisites 100% complete + aligned with learner goals) and updates immediately upon enrollment or lesson completion.
- **Zero-Reload State Sync:** Calling `Log Lesson (+1)`, `Enroll`, or `Transfer Center` updates the dashboard from the returned API payload and refreshes the learner picker status dots in place.
