import { prisma } from "./prisma";

export interface TopicWithLockState {
  id: string;
  moduleCategory: string;
  title: string;
  nativeTitle: string;
  subtitle: string;
  orderIndex: number;
  passingScore: number;
  flashcardCount: number;
  questionCount: number;
  unlocked: boolean;
  lessonDone: boolean;
  testPassed: boolean;
  bestScorePercent: number | null;
  speakingStars: number;
  focusScore: number | null;
}

/**
 * Computes sequential progression for all topics in a language for a student.
 * Rule:
 *  - Topic 1 (orderIndex === 1) is always unlocked.
 *  - Topic N (orderIndex > 1) unlocks when the student passes Topic N-1's Mock Test.
 */
export async function getLanguageTopicsForUser(
  languageId: string,
  userId: string | null
): Promise<TopicWithLockState[]> {
  const topics = await prisma.topic.findMany({
    where: { languageId },
    orderBy: { orderIndex: "asc" },
    include: {
      _count: {
        select: { flashcards: true, questions: true },
      },
    },
  });

  if (!userId) {
    return topics.map((t) => ({
      id: t.id,
      moduleCategory: t.moduleCategory,
      title: t.title,
      nativeTitle: t.nativeTitle,
      subtitle: t.subtitle,
      orderIndex: t.orderIndex,
      passingScore: t.passingScore,
      flashcardCount: t._count.flashcards,
      questionCount: t._count.questions,
      unlocked: t.orderIndex === 1,
      lessonDone: false,
      testPassed: false,
      bestScorePercent: null,
      speakingStars: 0,
      focusScore: null,
    }));
  }

  const topicIds = topics.map((t) => t.id);
  const [progressRows, attempts] = await Promise.all([
    prisma.studentProgress.findMany({
      where: { userId, topicId: { in: topicIds } },
    }),
    prisma.mockTestAttempt.findMany({
      where: { userId, topicId: { in: topicIds } },
      orderBy: { percentage: "desc" },
    }),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.topicId, p]));
  const bestAttemptMap = new Map<string, number>();
  for (const attempt of attempts) {
    const existing = bestAttemptMap.get(attempt.topicId);
    if (existing === undefined || attempt.percentage > existing) {
      bestAttemptMap.set(attempt.topicId, attempt.percentage);
    }
  }

  let previousTestPassed = true; // Topic 1 is unlocked by default
  return topics.map((t) => {
    const prog = progressMap.get(t.id);
    const unlocked = t.orderIndex === 1 || previousTestPassed;
    const lessonDone = prog?.lessonDone ?? false;
    const testPassed = prog?.testPassed ?? false;
    previousTestPassed = testPassed;

    return {
      id: t.id,
      moduleCategory: t.moduleCategory,
      title: t.title,
      nativeTitle: t.nativeTitle,
      subtitle: t.subtitle,
      orderIndex: t.orderIndex,
      passingScore: t.passingScore,
      flashcardCount: t._count.flashcards,
      questionCount: t._count.questions,
      unlocked,
      lessonDone,
      testPassed,
      bestScorePercent: bestAttemptMap.get(t.id) ?? null,
      speakingStars: prog?.speakingStars ?? 0,
      focusScore: prog?.focusScore ?? null,
    };
  });
}

export async function isTopicUnlockedForUser(
  topicId: string,
  userId: string | null
): Promise<boolean> {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    select: { id: true, languageId: true, orderIndex: true },
  });
  if (!topic) return false;
  if (topic.orderIndex === 1) return true;
  if (!userId) return false;

  const prevTopic = await prisma.topic.findUnique({
    where: {
      languageId_orderIndex: {
        languageId: topic.languageId,
        orderIndex: topic.orderIndex - 1,
      },
    },
    select: { id: true },
  });
  if (!prevTopic) return true;

  const prevProgress = await prisma.studentProgress.findUnique({
    where: {
      userId_topicId: {
        userId,
        topicId: prevTopic.id,
      },
    },
    select: { testPassed: true },
  });

  return Boolean(prevProgress?.testPassed);
}
