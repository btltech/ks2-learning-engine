/** Three short lessons a visitor can try without an account. */
export interface DemoQuestion {
  question: string;
  options: readonly string[];
  correct: string;
  explanation: string;
}
export interface DemoLesson {
  id: string;
  subject: string;
  icon: 'maths' | 'english' | 'science';
  year: string;
  title: string;
  teach: readonly string[];
  example: string;
  questions: readonly DemoQuestion[];
  activity: string;
}

export const DEMO_LESSONS: readonly DemoLesson[] = [
  {
    id: 'maths', subject: 'Maths', icon: 'maths', year: 'Year 4', title: 'Finding a fraction of an amount',
    teach: [
      'The bottom number of a fraction tells you how many equal parts to make.',
      'The top number tells you how many of those parts you need.',
      'So divide by the bottom number, then multiply by the top number.',
    ],
    example: 'What is three quarters of 20? First, 20 ÷ 4 = 5, so one quarter is 5. Then 3 × 5 = 15, so three quarters is 15.',
    questions: [
      { question: 'What is one quarter of 20?', options: ['4', '5', '10', '80'], correct: '5', explanation: 'Split 20 into 4 equal groups and each group has 5.' },
      { question: 'What is one third of 18?', options: ['3', '6', '9', '15'], correct: '6', explanation: '18 ÷ 3 = 6.' },
      { question: 'What is two thirds of 12?', options: ['4', '6', '8', '10'], correct: '8', explanation: 'One third of 12 is 4, so two thirds is 2 × 4 = 8.' },
      { question: 'A pack has 30 stickers. Ava uses three fifths of them. How many does she use?', options: ['6', '12', '15', '18'], correct: '18', explanation: '30 ÷ 5 = 6, and 3 × 6 = 18.' },
    ],
    activity: 'Find 12 small things, such as buttons or pasta shapes. Show one half, one third and three quarters of them.',
  },
  {
    id: 'english', subject: 'English', icon: 'english', year: 'Year 5', title: 'Similes, metaphors and personification',
    teach: [
      'A simile says that one thing is like another. It uses “like” or “as”.',
      'A metaphor says that one thing is another thing.',
      'Personification makes something that is not human act like a person.',
    ],
    example: '“The sea was like glass” is a simile. “The sea was a sheet of glass” is a metaphor. “The sea whispered to the sand” is personification.',
    questions: [
      { question: 'Which sentence has a simile?', options: ['The wind howled.', 'Her hands were as cold as ice.', 'The moon is a lantern.', 'We ran home.'], correct: 'Her hands were as cold as ice.', explanation: 'It compares her hands to ice and uses “as… as”.' },
      { question: '“The classroom was a zoo.” What is this?', options: ['A simile', 'A metaphor', 'Personification', 'A fact'], correct: 'A metaphor', explanation: 'It says that the classroom was a zoo, to show how noisy it was.' },
      { question: '“The old stairs grumbled under my feet.” What does this tell you?', options: ['The stairs were creaky', 'The stairs could talk', 'The stairs were new', 'Someone was cross'], correct: 'The stairs were creaky', explanation: 'Grumbling is something people do. Here it describes the noise of the stairs.' },
      { question: 'Which one best makes a snowy street sound peaceful?', options: ['Snow attacked the houses.', 'Snow was like a soft blanket.', 'Snow stabbed at the windows.', 'Snow swallowed the cars.'], correct: 'Snow was like a soft blanket.', explanation: 'A soft blanket makes us think of warmth and rest.' },
    ],
    activity: 'Look out of a window. Write one simile and one metaphor about what you can see.',
  },
  {
    id: 'science', subject: 'Science', icon: 'science', year: 'Year 3', title: 'How shadows are made',
    teach: [
      'Light travels in straight lines.',
      'An opaque object blocks light. A shadow is the dark place where the light cannot reach.',
      'When an object moves closer to the light, its shadow gets bigger.',
    ],
    example: 'Hold your hand between a torch and a wall. Your hand blocks some of the light, so you see its shadow. Move your hand closer to the torch and the shadow grows.',
    questions: [
      { question: 'What makes a shadow?', options: ['An object blocks light', 'A mirror shines', 'The wall is dirty', 'The Sun turns off'], correct: 'An object blocks light', explanation: 'The shadow is the place where the light cannot reach.' },
      { question: 'Which of these would make the darkest shadow?', options: ['A clear glass', 'A wooden block', 'Thin tissue paper', 'A clean window'], correct: 'A wooden block', explanation: 'Wood is opaque, so no light gets through it.' },
      { question: 'You move a toy closer to a torch. What happens to its shadow on the wall?', options: ['It gets bigger', 'It gets smaller', 'It turns red', 'It disappears'], correct: 'It gets bigger', explanation: 'The toy blocks more of the light when it is closer to the torch.' },
      { question: 'On a sunny day, when is your shadow usually shortest?', options: ['Early morning', 'Around midday', 'Late afternoon', 'Just before sunset'], correct: 'Around midday', explanation: 'The Sun is highest in the sky then. Never look straight at the Sun.' },
    ],
    activity: 'Use a torch and a toy to make a shadow. Can you make it twice as tall?',
  },
];
