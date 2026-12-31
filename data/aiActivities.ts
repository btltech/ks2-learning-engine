/**
 * Interactive activities for the AI lessons. Nothing here uses a live AI: the sorting answers were
 * written by people, and the two "train it" activities work out their results from what the child picks.
 */
export interface SortItem { text: string; answer: number; why: string }

export type FruitLabel = 'apple' | 'banana';
export type FruitColour = 'red' | 'green' | 'yellow';
export interface FruitCard { colour: FruitColour; label: FruitLabel }

export interface VoteGroup { name: string; votes: Readonly<Record<string, number>> }

interface Activity { title: string; intro: string }
export type AiActivity =
  | (Activity & { kind: 'sort'; choices: readonly string[]; facts?: readonly string[]; items: readonly SortItem[]; end: string })
  | (Activity & { kind: 'train'; examples: readonly FruitCard[]; tests: readonly FruitCard[]; end: string; win: string })
  | (Activity & { kind: 'votes'; groups: readonly VoteGroup[]; end: string })
  | (Activity & {
    kind: 'prompt';
    base: string;
    parts: readonly { label: string; words: string }[];
    /** One answer for each set of parts, keyed by their positions, such as "02". */
    answers: Readonly<Record<string, string>>;
    check: { question: string; options: readonly string[]; answer: number; why: string };
  });

export const AI_ACTIVITIES: Readonly<Record<string, AiActivity>> = {
  'What AI is and is not': {
    kind: 'sort',
    title: 'Can AI do it?',
    intro: 'Read each card. Decide whether AI can do it or cannot do it.',
    choices: ['AI can do this', 'AI cannot do this'],
    items: [
      { text: 'Sort photos of cats and dogs.', answer: 0, why: 'AI can learn the patterns in lots of photos and use them to sort new ones.' },
      { text: 'Feel proud of a drawing.', answer: 1, why: 'AI can make a picture, but it has no feelings, so it cannot be proud.' },
      { text: 'Write words that sound friendly.', answer: 0, why: 'AI can copy patterns in friendly words. That does not make it a friend.' },
      { text: 'Care about you when you are ill.', answer: 1, why: 'AI may say “Get well soon”, but it has no feelings. Only people and some animals can care.' },
      { text: 'Make a mistake.', answer: 0, why: 'AI makes guesses from patterns, and some of its guesses are wrong.' },
      { text: 'Get hungry.', answer: 1, why: 'AI is a computer system. It uses electricity, but it is not alive and never feels hungry.' },
    ],
    end: 'AI can do clever jobs, but it does not think or feel as a person does.',
  },
  'AI around us': {
    kind: 'sort',
    title: 'AI or a simple rule?',
    intro: 'Read about each machine. Decide whether its job needs AI that learned from examples, or only a simple rule.',
    choices: ['AI that learned from examples', 'A simple rule'],
    items: [
      { text: 'A phone guesses the next word in your message.', answer: 0, why: 'It learned which words often go together from lots of writing.' },
      { text: 'An automatic door opens when something moves in front of it.', answer: 1, why: 'The rule is: if something moves, open the door.' },
      { text: 'A video app suggests what to watch next.', answer: 0, why: 'It looks for patterns in what you and other people watch.' },
      { text: 'A street light comes on when it gets dark.', answer: 1, why: 'The rule is: if it is dark, switch on.' },
      { text: 'A phone finds every photo of the same dog.', answer: 0, why: 'It learned to recognise patterns, such as shapes and colours, from lots of photos.' },
      { text: 'A microwave beeps when the time runs out.', answer: 1, why: 'The rule is: when the timer reaches zero, beep.' },
    ],
    end: 'Ask yourself, “Did it learn from examples, or does it follow a simple rule?”',
  },
  'How AI learns from examples': {
    kind: 'train',
    title: 'Train a fruit finder',
    intro: 'Choose the training cards. Then test your fruit finder on four new pictures. Can you get all four right?',
    examples: [
      { colour: 'red', label: 'apple' }, { colour: 'green', label: 'apple' }, { colour: 'yellow', label: 'apple' },
      { colour: 'yellow', label: 'banana' }, { colour: 'green', label: 'banana' },
    ],
    tests: [
      { colour: 'red', label: 'apple' }, { colour: 'yellow', label: 'apple' }, { colour: 'yellow', label: 'banana' }, { colour: 'green', label: 'banana' },
    ],
    end: 'Change the training cards and test it again. Look for what makes its predictions better or worse.',
    win: 'All four are right. Now find the fewest training cards that still get them all right.',
  },
  'When AI gets it wrong': {
    kind: 'sort',
    title: 'Check the AI’s answers',
    intro: 'These are answers that an AI might give. Use only the fact file to check each one.',
    choices: ['The fact file says it is true', 'The fact file says it is false', 'The fact file does not say'],
    facts: ['Penguins cannot fly, but they swim very well.', 'An octopus has three hearts.', 'Spiders have eight legs. They are not insects.', 'The blue whale is the largest animal on Earth.'],
    items: [
      { text: 'A penguin can fly.', answer: 1, why: 'Most birds can fly, so the AI copied that pattern. The fact file says that penguins cannot.' },
      { text: 'An octopus has three hearts.', answer: 0, why: 'It sounds strange, but the fact file says that it is true.' },
      { text: 'A spider is an insect with six legs.', answer: 1, why: 'The answer sounds sure, but spiders have eight legs and are not insects.' },
      { text: 'Octopuses often live for 50 years.', answer: 2, why: 'You need another source for this one. In fact, most octopuses live for only a few years.' },
      { text: 'No animal on Earth is larger than a blue whale.', answer: 0, why: 'The words are different, but the fact file says the same thing.' },
    ],
    end: 'You cannot tell whether an answer is true from how sure it sounds. Check it with a source that you trust.',
  },
  'Fair and unfair training data': {
    kind: 'votes',
    title: 'Whose votes count?',
    intro: 'A school wants to predict what children would like to add to the playground. Choose whose votes to use as the training data. Then see how the prediction changes.',
    groups: [
      { name: 'Football club', votes: { 'football goals': 7, 'a climbing frame': 1 } },
      { name: 'Youngest children', votes: { 'a climbing frame': 7, 'a quiet garden': 2 } },
      { name: 'Book club', votes: { 'a quiet garden': 4, 'a climbing frame': 2 } },
      { name: 'Children who use wheelchairs', votes: { 'a wheelchair swing': 2 } },
    ],
    end: 'The most popular choice can still hide what a small group needs. That is why people must check what an AI predicts, and ask who might be left out.',
  },
  'Real or made with AI?': {
    kind: 'sort',
    title: 'What would you do?',
    intro: 'Read what appears on the screen. Choose the best thing to do.',
    choices: ['Enjoy it or use it', 'Stop and check it first', 'Tell a trusted adult'],
    items: [
      { text: 'An artist shares a picture of a purple dragon. The label says, “I made this with AI.”', answer: 0, why: 'The artist is honest about how it was made, and nobody is being misled.' },
      { text: 'A video seems to show a famous singer saying, “I am moving to your town.”', answer: 1, why: 'The video may be fake, and the motive may be to get attention. See whether the singer’s own website or the local news says the same.' },
      { text: 'Someone has made a fake picture of a child in your class to embarrass them.', answer: 2, why: 'This can really hurt them. Do not share it. Tell a trusted adult straight away.' },
      { text: 'You are doing a project on weather. You find a rainfall map on the Met Office website.', answer: 0, why: 'The Met Office is the UK’s national weather service, so it is a good source to use.' },
      { text: 'An account that nobody knows posts a photo of deep snow on a British beach in July.', answer: 1, why: 'It is surprising and the source is unknown. See whether a weather service or news that you trust says the same before you believe it.' },
      { text: 'A voice message sounds like your aunt. It asks for money and says to keep it secret.', answer: 2, why: 'AI can copy a voice. A trusted adult can call your aunt on the number that they already have.' },
    ],
    end: 'Before you share, ask who made it, why they made it, and whether a source that you trust says the same.',
  },
  'AI is not a person': {
    kind: 'sort',
    title: 'Would you type it?',
    intro: 'Your teacher is showing the class a chatbot that the school has chosen. What should happen to each message?',
    choices: ['Fine to type', 'Keep it private', 'Tell a trusted adult instead'],
    items: [
      { text: 'Give me three ideas for a story about a dragon.', answer: 0, why: 'This has no personal information, and you will still write the story yourself.' },
      { text: 'My name is Jo Baker and I live at 12 Hill Road.', answer: 1, why: 'A full name and an address show who you are and where you live.' },
      { text: 'Someone keeps being unkind to me and I feel scared.', answer: 2, why: 'A chatbot cannot care for you or keep you safe. A real person can listen and help.' },
      { text: 'My password is Tiger77. Please remember it for me.', answer: 1, why: 'Never type a password into a chat. It may be kept, and other people may be able to see it.' },
      { text: 'Which planet is the largest in our solar system?', answer: 0, why: 'This is a question about facts. You should still check the answer.' },
      { text: 'I have taken some medicine that is not mine.', answer: 2, why: 'This could be an emergency, even if you feel well. Tell an adult at once. If there is no adult with you, call 999.' },
    ],
    end: 'A chatbot may sound kind, but it is a program. Real worries need real people.',
  },
  'Using AI fairly and checking it': {
    kind: 'prompt',
    title: 'Build a better prompt',
    intro: 'Add parts to the prompt and see how the answer changes. People wrote these answers to show the idea. This is not a live AI.',
    base: 'Tell me about the Moon',
    parts: [
      { label: 'Say what you want to know', words: 'explain why it seems to change shape' },
      { label: 'Say who it is for', words: 'write for a 10-year-old' },
      { label: 'Say how long it should be', words: 'use two short sentences' },
    ],
    answers: {
      '': 'The Moon is Earth’s natural satellite. It has a diameter of approximately 3,474 kilometres and a surface of craters, mountains and solidified lava plains. It orbits at an average distance of approximately 384,400 kilometres, and it has been explored by a large number of spacecraft.',
      '0': 'The lunar phases are a consequence of the changing geometry of the Sun, Earth and Moon. As the Moon orbits, the illuminated fraction of its disc that is visible to an observer on Earth varies in a cycle of approximately 29.5 days.',
      '1': 'The Moon goes around the Earth. It is made of rock and is covered in craters. Astronauts first walked on it in 1969. There is no air to breathe, so they wore spacesuits. You would weigh much less there than you do at home.',
      '2': 'The Moon is Earth’s only natural satellite. It orbits at an average distance of approximately 384,400 kilometres.',
      '01': 'The Moon does not make its own light. The Sun lights up one half of it. As the Moon travels around the Earth, we see different amounts of the sunlit half. Sometimes we see all of it, and sometimes only a thin slice. It takes about a month to go from one full Moon to the next.',
      '02': 'The phases result from the changing geometry of the Sun, Earth and Moon. The visible illuminated fraction varies over approximately 29.5 days.',
      '12': 'The Moon is a ball of rock that goes around the Earth. Astronauts first walked on it in 1969.',
      '012': 'The Moon seems to change shape because the Earth’s shadow covers part of it. It takes about a month to go from one full Moon to the next.',
    },
    check: {
      question: 'The prompt is clear now, but one part of the answer is false. Which part should you put right?',
      options: ['The Earth’s shadow makes the Moon seem to change shape.', 'It takes about a month to go from one full Moon to the next.'],
      answer: 0,
      why: 'We see different amounts of the half that the Sun lights up. The Earth’s shadow only falls on the Moon during a lunar eclipse. A clear prompt does not make an answer true, so always check.',
    },
  },
};

export const getAiActivity = (subject: string, title: string): AiActivity | undefined =>
  subject === 'Computing' && Object.hasOwn(AI_ACTIVITIES, title) ? AI_ACTIVITIES[title] : undefined;

export type FruitGuess = FruitLabel | 'not sure';

const shapeOf = (card: FruitCard) => (card.label === 'apple' ? 'round' : 'long');

/** Finds the training cards most like the new picture: one point for the same colour, one for the same shape. */
export const guessFruit = (training: readonly FruitCard[], picture: FruitCard): FruitGuess => {
  const best = (label: FruitLabel) => Math.max(-1, ...training.filter((card) => card.label === label)
    .map((card) => Number(card.colour === picture.colour) + Number(shapeOf(card) === shapeOf(picture))));
  const apple = best('apple');
  const banana = best('banana');
  return apple === banana ? 'not sure' : apple > banana ? 'apple' : 'banana';
};

/** Adds up the chosen groups' votes, most popular first. */
export const countVotes = (groups: readonly VoteGroup[]): [string, number][] => {
  const totals = new Map<string, number>();
  for (const { votes } of groups) for (const [choice, count] of Object.entries(votes)) totals.set(choice, (totals.get(choice) ?? 0) + count);
  return [...totals].sort(([, a], [, b]) => b - a);
};

const listOf = (items: readonly string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

export const fruitExplanation = (training: readonly FruitCard[], picture: FruitCard): string => {
  const guess = guessFruit(training, picture);
  const labels = new Set(training.map((card) => card.label));
  if (guess === 'not sure') return 'This picture is as much like its apples as its bananas.';
  if (guess === picture.label) return labels.size === 1 ? `It is right, but only because it says ${guess} every time.` : `It is most like the ${guess}s that it learned from.`;
  return `It has never seen a ${picture.label}, so it does not know that word.`;
};

export const votesSummary = (groups: readonly VoteGroup[], all: readonly VoteGroup[]): string => {
  const [[choice]] = countVotes(groups);
  const missing = all.filter((group) => !groups.includes(group)).map((group) => group.name.toLowerCase());
  return `The prediction is ${choice}. ${missing.length ? `Missing: ${listOf(missing)}.` : 'Every group is included.'}`;
};

export const promptWords = (activity: Extract<AiActivity, { kind: 'prompt' }>, chosen: readonly number[]): string =>
  `${[activity.base, ...chosen.map((index) => activity.parts[index].words)].join('. ').replace(/\. (\w)/g, (_, letter: string) => `. ${letter.toUpperCase()}`)}.`;

/** Everything in an activity that the "Read it to me" buttons can say. */
export const aiActivityWords = (activity: AiActivity): string[] => {
  const intro = [`${activity.title}${/[?!]$/.test(activity.title) ? '' : '.'}`, activity.intro];
  if (activity.kind === 'sort') return [...intro, ...(activity.facts ?? []), ...activity.items.flatMap((item) => [item.text, item.why]), activity.end];
  if (activity.kind === 'prompt') return [...intro, ...Object.values(activity.answers), activity.check.question, ...activity.check.options, activity.check.why];
  return activity.kind === 'train' ? [...intro, activity.end, activity.win] : [...intro, activity.end];
};
