import type { SubjectId } from "@/types/student";

export interface StudyPlanTask {
  id: string;
  dayLabel: string;
  timeSlot: string;
  subjectId: SubjectId | "break";
  title: string;
  taskType: "learn" | "practice" | "revision" | "test" | "rest";
  durationMinutes: number;
  completed: boolean;
}

export interface StudyPlanInput {
  dailyMinutes: number;
  examDate: string;
  subjects: SubjectId[];
  difficultTopics: string[];
  preferredSlot: "morning" | "afternoon" | "evening";
  pendingRevisionCount?: number;
}

const slotStartMap = {
  morning: "07:00 AM",
  afternoon: "04:00 PM",
  evening: "06:30 PM",
};

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Generates a realistic 7-day study schedule with mandatory rest breaks
 * so students avoid burnout and impossible workloads.
 */
export function generateRealisticStudyPlan(input: StudyPlanInput): StudyPlanTask[] {
  const safeDailyMinutes = Math.max(30, Math.min(180, input.dailyMinutes || 60));
  const subjects: SubjectId[] = input.subjects.length > 0 ? input.subjects : ["math", "science"];
  const tasks: StudyPlanTask[] = [];

  for (let d = 0; d < 7; d++) {
    const dayLabel = dayNames[d];
    const primarySubject = subjects[d % subjects.length];
    const secondarySubject = subjects[(d + 1) % subjects.length];
    const difficultNote =
      input.difficultTopics.length > 0
        ? input.difficultTopics[d % input.difficultTopics.length]
        : "Core chapter concepts";

    // Sunday includes lighter revision + explicit rest
    if (d === 6) {
      tasks.push({
        id: `task-sun-rev-${d}`,
        dayLabel,
        timeSlot: slotStartMap[input.preferredSlot],
        subjectId: primarySubject,
        title: `Weekly calm revision & missed questions (${primarySubject})`,
        taskType: "revision",
        durationMinutes: Math.min(40, safeDailyMinutes),
        completed: false,
      });
      tasks.push({
        id: `task-sun-rest-${d}`,
        dayLabel,
        timeSlot: "After study",
        subjectId: "break",
        title: "Rest & screen-free recharge period",
        taskType: "rest",
        durationMinutes: 20,
        completed: false,
      });
      continue;
    }

    const block1 = Math.round(safeDailyMinutes * 0.55);
    const block2 = Math.max(15, safeDailyMinutes - block1);

    tasks.push({
      id: `task-${d}-1`,
      dayLabel,
      timeSlot: slotStartMap[input.preferredSlot],
      subjectId: primarySubject,
      title: `Focus session: ${difficultNote} (${primarySubject})`,
      taskType: d % 2 === 0 ? "learn" : "practice",
      durationMinutes: block1,
      completed: false,
    });

    tasks.push({
      id: `task-${d}-break`,
      dayLabel,
      timeSlot: "Mid-session break",
      subjectId: "break",
      title: "10-minute stretch & hydration break",
      taskType: "rest",
      durationMinutes: 10,
      completed: false,
    });

    tasks.push({
      id: `task-${d}-2`,
      dayLabel,
      timeSlot: "Block 2",
      subjectId: secondarySubject,
      title:
        d === 5
          ? `Short self-test & review (${secondarySubject})`
          : `Practice questions & notes (${secondarySubject})`,
      taskType: d === 5 ? "test" : "revision",
      durationMinutes: block2,
      completed: false,
    });
  }

  return tasks;
}

/**
 * Automatically adjusts a student's plan when tasks were missed or weak topics grew,
 * folding unfinished high-priority tasks into realistic upcoming daily slots without overload.
 */
export function rebalanceStudyPlanForMissedTasks(params: {
  existingTasks: StudyPlanTask[];
  input: StudyPlanInput;
}): StudyPlanTask[] {
  const missed = params.existingTasks.filter(
    (t) => !t.completed && t.taskType !== "rest"
  );
  const completed = params.existingTasks.filter((t) => t.completed);
  const priorityTopics = Array.from(
    new Set([
      ...missed.slice(0, 3).map((m) => m.title.replace(/^Focus session:\s*/i, "")),
      ...params.input.difficultTopics,
    ])
  ).slice(0, 6);

  const fresh = generateRealisticStudyPlan({
    ...params.input,
    difficultTopics: priorityTopics,
  });

  // Preserve up to 2 completed tasks from this week for continuity, capped cleanly
  return [...completed.slice(0, 2), ...fresh];
}
