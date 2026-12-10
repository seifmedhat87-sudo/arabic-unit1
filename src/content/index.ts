import type { Branch, BranchId, Lesson, Question } from './types';
import { adabLessons } from './adab';
import { nususLessons } from './nusus';
import { qiraaLessons } from './qiraa';
import { balaghaLessons } from './balagha';
import { nahwLessons } from './nahw';
import { adabQuestions } from './questions-adab';
import { nususQuestions } from './questions-nusus';
import { qiraaQuestions } from './questions-qiraa';
import { balaghaQuestions } from './questions-balagha';
import { nahwQuestions } from './questions-nahw';

export const branches: Branch[] = [
  {
    id: 'adab',
    title: 'الأدب',
    short: 'أدب',
    emoji: '📜',
    description: 'الشعر الجاهلي: البيئة التي وُلد فيها، وبناء القصيدة، وأغراضه، ونماذج من شعرائه.',
  },
  {
    id: 'nusus',
    title: 'النصوص',
    short: 'نصوص',
    emoji: '📖',
    description: 'نص «شباب تسامى للعلا وكهول» للسموأل: القراءة والفهم والتحليل والتذوق.',
  },
  {
    id: 'qiraa',
    title: 'القراءة المتحررة',
    short: 'قراءة',
    emoji: '🧭',
    description: 'مهارات فهم المقروء: الفكرة، والحجة، والمفردة في سياقها، واستراتيجيات الإجابة.',
  },
  {
    id: 'balagha',
    title: 'البلاغة',
    short: 'بلاغة',
    emoji: '✨',
    description: 'الصورة الفنية: التشبيه بأقسامه، والحقيقة والمجاز، وطريقة اكتشاف نوع الصورة.',
  },
  {
    id: 'nahw',
    title: 'النحو',
    short: 'نحو',
    emoji: '🧩',
    description: 'كان وأخواتها: الناقصة والتامة، وأنواع الخبر، وأفعال المقاربة، واقتران الخبر بأن.',
  },
];

const allLessons: Lesson[] = [
  ...adabLessons,
  ...nususLessons,
  ...qiraaLessons,
  ...balaghaLessons,
  ...nahwLessons,
];

export const lessons: Lesson[] = allLessons
  .slice()
  .sort((a, b) => {
    const ia = branches.findIndex((x) => x.id === a.branch);
    const ib = branches.findIndex((x) => x.id === b.branch);
    return ia === ib ? a.order - b.order : ia - ib;
  });

export const questions: Question[] = [
  ...adabQuestions,
  ...nususQuestions,
  ...qiraaQuestions,
  ...balaghaQuestions,
  ...nahwQuestions,
];

export const lessonById = new Map<string, Lesson>(lessons.map((l) => [l.id, l]));
export const questionById = new Map<string, Question>(questions.map((q) => [q.id, q]));

export function getLesson(id: string): Lesson | undefined {
  return lessonById.get(id);
}

export function lessonsOf(branch: BranchId): Lesson[] {
  return lessons.filter((l) => l.branch === branch);
}

export function questionsOfLesson(lessonId: string): Question[] {
  return questions.filter((q) => q.lessonId === lessonId);
}

export function questionsOfBranch(branch: BranchId): Question[] {
  return questions.filter((q) => q.branch === branch);
}

export function quickQuestionFor(lesson: Lesson): Question | undefined {
  return questionById.get(lesson.quickQuestionId) ?? questionsOfLesson(lesson.id)[0];
}

export function nextLessonOf(lesson: Lesson): Lesson | undefined {
  if (lesson.nextLessonId) return lessonById.get(lesson.nextLessonId);
  const idx = lessons.findIndex((l) => l.id === lesson.id);
  return idx >= 0 ? lessons[idx + 1] : undefined;
}

export const totalQuestions = questions.length;

export function countByBranch(branch: BranchId): number {
  return questionsOfBranch(branch).length;
}
