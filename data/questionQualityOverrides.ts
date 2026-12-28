import { QuestionType, type BankQuestion } from '../types';
import { answerContradictsCalculation } from '../utils/arithmeticCheck';
import { QUESTION_CORRECTIONS, type QuestionOverride } from './questionCorrections';
import { EXPLANATION_OVERRIDES } from './questionExplanations';

const UNNAMED_PLACE = 'The question is about a town that is never named, so its answer cannot be known.';
const MISSING_MATERIAL = 'The question refers to a story, recording or chart that is not shown.';

/**
 * Non-destructive corrections keyed by stable question ID. The original bank
 * files and Firestore documents remain untouched, so every change is auditable
 * and reversible.
 */
const QUESTION_OVERRIDES: Record<string, QuestionOverride> = {
  ...EXPLANATION_OVERRIDES,
  ...QUESTION_CORRECTIONS,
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

  // Religious Education and PSHE questions held in Firestore.
  'vE6eH5tpNL9gIHg8ZzUF': { quarantineReason: 'It teaches children never to share a friend’s secret, even when an adult asks. Unsafe secrets must be told.' },
  'Flfizuo5pEzyt5yGmNyf': { quarantineReason: 'It marks “never go with strangers” as the wrong answer.' },
  'F2Wu9SSBckPWZlmdN3m6': { quarantineReason: 'It tells a child to deal with a fire alone and to call for help only if that fails.' },
  'nMzbTCVuosMPMQjl2zOo': { quarantineReason: 'It tells children they must forgive someone who upset them. Forgiving is their own choice.' },
  'CjC2i2HrnupOGIgq8Pfm': { quarantineReason: '“Fire space” is not a term anyone uses, so a child cannot know the answer.' },
  'wKj8PS1JyHls7emN0EaS': { quarantineReason: 'Parliament is changing the voting age for general elections, so the stored answer may go out of date.' },
  'xNWjjvsPnj18nL3dFWej': { quarantineReason: 'The law on kites in the street has not been repealed, so “used to be” is misleading.' },
  'H5Y0rsZauUChfYZYXBJM': { quarantineReason: 'It marks a personal opinion about a Bible story as right or wrong.' },
  'sf5EJpbdvu8to5WND1De': { quarantineReason: 'It marks a guess about what might have happened in a Bible story as right or wrong.' },
  'QVmnJ86NZIKIDoWRyagO': { quarantineReason: 'It treats being upset as a failure, and the story does not say that Lily was upset.' },
  'JCCDOV2hBlMCFK8dnG0W': { quarantineReason: 'More than one option is a sensible answer.' },
  'Ov9HWDbIRi6bV8r4v0dT': { quarantineReason: 'Many different words fit the gap, so the answer is a guess.' },
  'OUzxFKZTtkUIIpEpZ6AO': { quarantineReason: 'Many different words fit the gap, so the answer is a guess.' },
  // Many Hindus celebrate this. Sikhs and Jains celebrate at the same time.
  'B8nK1BsRC8WCmg8m7Na4': {
    patch: {
      question: 'Which festival of lights do many Hindus celebrate with lamps, sweets and fireworks?',
      options: ['Hanukkah', 'Easter', 'Diwali', 'Eid al-Fitr'],
      correctAnswer: 'Diwali',
      explanation: 'At Diwali, many Hindus celebrate light over darkness and good over evil. Sikhs and Jains also celebrate at this time.',
    },
  },
  // Two wrong options were claims about which religion is true.
  'YnoQ44pa71Xeg1IjGc3o': {
    patch: {
      options: ['Everyone wants to be different from each other.', 'People choose a religion by drawing lots.', 'Different communities and cultures have developed their own ways of understanding life’s big questions.', 'Every country has a law that picks one religion.'],
      correctAnswer: 'Different communities and cultures have developed their own ways of understanding life’s big questions.',
      question: 'What is one reason why there are many different religions and beliefs around the world?',
    },
  },
  // Some Christians would choose the old option about ruling over other creatures.
  '8e1jkq8bshHLOggLrrAN': {
    patch: {
      question: 'Many Christians believe God created humans “in His own image”. What do they often take this to mean?',
      options: ['Humans were made to be servants.', 'Humans look exactly like God.', 'Humans are special and have a unique connection to God.', 'Humans can never make mistakes.'],
      correctAnswer: 'Humans are special and have a unique connection to God.',
      explanation: 'Many Christians say it means that people share something of God’s nature, such as love, reason and creativity.',
    },
  },
  // It asked for an order but only has one gap.
  'nSFaMY5LSkjbMesuEvB0': {
    patch: {
      question: 'In the Genesis creation story, the sky is made on the second day. On which day do dry land and plants appear? The _____ day.',
    },
  },
  // Karma is a living belief, not only an ancient idea.
  'o5itESn8upj0nlkApr2f': {
    patch: {
      question: 'Many Hindus, Buddhists, Jains and Sikhs believe in karma. Which of these best describes the idea of karma?',
      explanation: 'Karma is the belief that what you do has effects that come back to you, so it matters how you act.',
    },
  },
  // Not every adult can vote in a general election.
  'BgTbXpuFx1BQFYZqpmgX': {
    patch: {
      question: 'True or false: In the UK, how much money you have makes no difference to whether you can vote in a general election.',
      explanation: 'Long ago, only people with enough property could vote. That is no longer a rule.',
    },
  },
  // The UK is a monarchy and a democracy.
  'Pux6tDa0sxbo4SAi2Qf1': {
    patch: {
      question: 'What is the main difference between a country where a king or queen makes all the rules and a democracy?',
      options: ['In a democracy, everyone gets to be king or queen for a day.', 'In a democracy, nobody has to follow any rules.', 'In a democracy, the people have a say in who makes decisions.', 'In a democracy, everyone earns the same amount of money.'],
      correctAnswer: 'In a democracy, the people have a say in who makes decisions.',
      explanation: 'Some countries have both. The UK has a king, but the people vote for Members of Parliament, who make the laws.',
    },
  },
  // One wrong option was close to the right answer.
  'iDwngIDAOYziSECntK4j': {
    patch: {
      options: ['There is no real difference; they mean the same thing.', 'Actively listening means paying attention to their words and feelings, and understanding their message.', 'Hearing is for loud voices, listening is for quiet ones.', 'Hearing happens all the time, listening only happens in school.'],
      correctAnswer: 'Actively listening means paying attention to their words and feelings, and understanding their message.',
    },
  },
  // Telling a teacher was marked wrong, but it is a kind thing to do.
  'im9PJDUMWvf52FAVckhX': {
    patch: {
      question: 'You see a new child sitting alone in the playground. What is a kind thing to do?',
      options: ['Point them out to your friends.', 'Stare at them to see if they make friends.', 'Invite them to play with you and your friends.', 'Keep playing and ignore them.'],
      correctAnswer: 'Invite them to play with you and your friends.',
      explanation: 'Inviting someone to join in helps them to feel that they belong. You can also tell a teacher if someone looks lonely.',
    },
  },
  // Several names for this are in common use.
  '98lqyJvqSkJetstYN6LQ': {
    patch: {
      acceptableAnswers: ['safe', 'support', 'trusted', 'trust', 'help'],
    },
  },
  // The same answer can be written in several ways.
  'O3BQKftreDRBWBNwjN81': {
    patch: {
      acceptableAnswers: ['stop drop roll', 'stop drop and roll', 'stop, drop and roll', 'stop, drop, and roll', 'stop, drop & roll', 'stop and drop and roll'],
    },
  },
  // Spelling.
  '43uxPv6p6khx1ZICYbig': {
    patch: {
      question: 'Complete this sentence: When we vote for our School Council representative, we are practising ___________ in our school, which means everyone gets a say.',
    },
  },
  // Spelling.
  'nYbPMSpEwPeY7yOtw9am': {
    patch: {
      question: 'What is the main purpose of practising deep breathing exercises when you feel stressed or anxious?',
    },
  },
  // Spelling.
  'DaRUM03ttZaWEehLSMep': {
    patch: {
      question: 'Why is it a good idea for every family to have a fire escape plan and practise it together, even if they hope never to use it?',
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
  if (answerContradictsCalculation(question.question, question.correctAnswer)) return 'The stored answer does not match the calculation.';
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
  // Saving proof is an adult's job, and saving some pictures is against the law.
  const advice = normalized(`${question.correctAnswer} ${question.explanation ?? ''}`);
  if (/\b(save|saving|keep|keeping|take|taking|collect|collecting)\b[^.]{0,30}\b(evidence|proof|screenshots?)\b|\bscreenshot (it|them|the)\b|\bsave (the|any|all) (messages?|pictures?|images?|photos?)\b/.test(advice) && !/\b(never|do not|not have to)\b/.test(advice)) {
    return 'The question tells a child to collect evidence instead of going to a trusted adult.';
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
