import { QuestionType, type BankQuestion } from '../types';

interface QuestionOverride {
  patch?: Partial<BankQuestion>;
  quarantineReason?: string;
}

const UNNAMED_PLACE = 'The question is about a town that is never named, so its answer cannot be known.';
const MISSING_MATERIAL = 'The question refers to a story, recording or chart that is not shown.';

/**
 * Non-destructive corrections keyed by stable question ID. The original bank
 * files and Firestore documents remain untouched, so every change is auditable
 * and reversible.
 */
const QUESTION_OVERRIDES: Record<string, QuestionOverride> = {
  'geo-plac-mirgtd6f-1': {
    patch: {
      question: 'True or False: The River Thames flows through London and is the longest river entirely within England.',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'The Thames flows through London and is the longest river wholly within England. The River Severn is longer overall, but part of it flows through Wales.',
    },
  },
  'geo-loca-mirgt42f-0': {
    patch: {
      question: 'Which city stands on the River Tyne in north-east England?',
      options: ['Edinburgh', 'Glasgow', 'Newcastle upon Tyne', 'Bristol'],
      correctAnswer: 'Newcastle upon Tyne',
      explanation: 'Newcastle upon Tyne stands on the north bank of the River Tyne. The river reaches the North Sea farther east at Tynemouth.',
    },
  },
  'his-loca-mirgx953-1': {
    quarantineReason: 'The question says “our county” but supplies no location, so its answer cannot be established.',
  },
  'geo-geog-mirjsgom-4': {
    quarantineReason: 'This tests an internal curriculum code rather than a child’s geographical knowledge.',
  },

  // Questions about a town that is never named.
  'his-loca-mirgx953-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirgxkq5-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirgxkq5-2': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirgxkq5-3': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirgxuxw-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirgxuxw-1': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjujqf-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjujqf-2': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjujqf-4': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjujqf-5': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-1': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-2': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-3': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-4': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-5': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjv4z3-6': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjvlp3-0': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjvlp3-2': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjvlp3-3': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjvlp3-4': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjvlp3-5': { quarantineReason: UNNAMED_PLACE },
  'his-loca-mirjujqf-3': {
    patch: { question: 'Which activity would help you learn more about a town’s history?' },
  },

  // Questions about a story, recording or chart that the child is never given.
  'lan-list-mirgzj56-0': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirgzj56-1': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirgzj56-3': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirgzvoi-0': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjxnit-0': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjxnit-1': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjxnit-3': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjxnit-4': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-0': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-1': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-2': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-3': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-4': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-6': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjy88m-7': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjyqbd-0': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjyqbd-1': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjyqbd-2': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjyqbd-3': { quarantineReason: MISSING_MATERIAL },
  'lan-list-mirjyqbd-4': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirh1pkn-0': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirh1pkn-1': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirh1pkn-3': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirh1ydq-0': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirh1ydq-1': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-0': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-1': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-3': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-4': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-6': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1amz-7': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1qxt-0': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1qxt-2': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1qxt-3': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1qxt-4': { quarantineReason: MISSING_MATERIAL },
  'lan-read-mirk1qxt-5': { quarantineReason: MISSING_MATERIAL },
  'eng-read-mirib51q-2': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-miri0buf-1': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirllyed-0': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirllyed-5': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-miri0buf-0': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirllyed-2': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirlmjzn-0': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirlmjzn-2': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirlmjzn-3': { quarantineReason: MISSING_MATERIAL },
  'mat-stat-mirlmjzn-7': { quarantineReason: MISSING_MATERIAL },
  'mus-list-mirka3a0-1': { quarantineReason: MISSING_MATERIAL },
  'mus-list-mirka3a0-2': { quarantineReason: MISSING_MATERIAL },
  'mus-list-mirka3a0-3': { quarantineReason: MISSING_MATERIAL },
  'mus-list-mirka3a0-4': { quarantineReason: MISSING_MATERIAL },
  'mus-list-mirka3a0-5': { quarantineReason: MISSING_MATERIAL },

  // Questions whose stored answer was wrong.
  'mat-stat-mirln62s-3': { quarantineReason: 'Attendance rose by 10 in three of the four years offered, so there is no single answer.' },
  'art-arth-mirgilor-3': {
    quarantineReason: 'Frank Lloyd Wright was American, and the Guggenheim Museum is in New York, not Arizona.',
  },
  'sci-ligh-mirkwaqt-0': { quarantineReason: 'Looking at a bright light does not make you “see a shadow”.' },
  'geo-geog-mirjsgom-3': { quarantineReason: 'A 120 m hill is not a mountain peak.' },
  'eng-read-miriaqn4-0': {
    patch: {
      question: 'In the story “The Three Little Pigs”, what did the second pig use to build his house?',
      options: ['Sticks', 'Straw', 'Bricks', 'Stone'],
      explanation: 'The first pig used straw, the second used sticks and the third used bricks.',
    },
  },
  'eng-read-mirm3xlu-1': {
    patch: {
      question: 'The night sky showed only a crescent moon. What does “crescent” mean?',
      options: ['A full circle', 'A thin curved shape', 'A dark spot', 'An explosion'],
      correctAnswer: 'A thin curved shape',
      explanation: 'A crescent is a thin curved shape, like the Moon just after a new moon.',
    },
  },
  'e-rc-01': { patch: { question: 'Who is the main character in a story?', options: ['The person the story is mostly about', 'Always the villain', 'Always the narrator', 'Someone mentioned once'], correctAnswer: 'The person the story is mostly about' } },
  'mat-meas-mirlifyk-3': {
    patch: { question: 'True or False: 7 o’clock in the morning is written as 07:00 on a 24-hour clock.' },
  },
  'geo-geog-mirjr9jr-2': {
    patch: { question: 'True or False: Walking around your school and drawing a sketch map is a kind of fieldwork.' },
  },
  'sci-ligh-mirkvqht-4': {
    patch: { question: 'True or False: The higher the Sun is in the sky, the shorter the shadows are.' },
  },
  'mus-nota-mirkbma1-3': {
    patch: {
      question: 'True or False: A ledger line is a short extra line for notes that are too high or too low to fit on the staff.',
    },
  },
};

const normalized = (value: unknown): string => String(value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();

function answerCanBeResolved(question: BankQuestion): boolean {
  const type = question.questionType || QuestionType.MultipleChoice;
  if (type === QuestionType.Drawing) return Boolean(question.question.trim());
  if (type === QuestionType.Ordering) {
    return question.options.length >= 2
      && Array.isArray(question.correctOrder)
      && question.correctOrder.length === question.options.length;
  }
  if (type === QuestionType.Matching) return Array.isArray(question.matchingPairs) && question.matchingPairs.length >= 2;
  if (type === QuestionType.DragAndDrop) {
    return Array.isArray(question.dragItems) && question.dragItems.length > 0
      && Array.isArray(question.dropZones) && question.dropZones.length > 0;
  }

  const answer = normalized(question.correctAnswer);
  if (!answer) return false;
  if (type === QuestionType.FillInBlank) return true;
  if (question.options.some((option) => normalized(option) === answer)) return true;
  const numeric = Number(answer);
  if (Number.isInteger(numeric) && (question.options[numeric] || question.options[numeric - 1])) return true;
  const letter = answer.match(/^([a-f])(?:[.)\s:]|$)/i);
  return Boolean(letter && question.options[letter[1].toLowerCase().charCodeAt(0) - 97]);
}

export function getQuestionQuarantineReason(question: BankQuestion): string | null {
  const override = QUESTION_OVERRIDES[question.id];
  if (override?.quarantineReason) return override.quarantineReason;
  if (!question.question?.trim()) return 'Question text is missing.';
  if (!Array.isArray(question.options)) return 'Answer options are malformed.';
  if (new Set(question.options.map(normalized)).size !== question.options.length) return 'Answer options are duplicated.';
  if (!answerCanBeResolved(question)) return 'The stored correct answer cannot be resolved.';
  if (!Array.isArray(question.ageGroup) || question.ageGroup.length === 0 || question.ageGroup.some((age) => ![7, 8, 9, 10, 11].includes(age))) {
    return 'The question has no valid KS2 age range.';
  }

  const text = normalized(question.question);
  if (/\b(our (county|town|village|city|local area)|your (town|village|local area)|near your school|the town we are studying)\b/.test(text)) {
    return 'The question depends on local context that was not supplied.';
  }
  if (/\b(listen to (the|a) (short |following )?(story|speech|conversation|dialogue|recording|audio)|in the audio clip)\b/.test(text)) {
    return 'The question refers to a recording that is not supplied.';
  }
  if (/\bwhich (national )?curriculum objective\b/.test(text)) {
    return 'The question tests internal curriculum metadata instead of subject knowledge.';
  }
  return null;
}

export function applyQuestionQualityControls(question: BankQuestion): BankQuestion | null {
  const override = QUESTION_OVERRIDES[question.id];
  const corrected = override?.patch ? { ...question, ...override.patch } : question;
  return getQuestionQuarantineReason(corrected) ? null : corrected;
}

export function getQuestionOverride(id: string): QuestionOverride | null {
  return QUESTION_OVERRIDES[id] || null;
}
