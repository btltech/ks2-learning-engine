import { BankQuestion, Difficulty } from '../../types';

export const artQuestions: BankQuestion[] = [
  // ===== COLORS (20 Questions) =====
  // Easy (7-8)
  { id: 'a-co-01', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'Which is a primary colour?', options: ['Red', 'Green', 'Purple', 'Orange'], correctAnswer: 'Red' },
  { id: 'a-co-02', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'Blue + Yellow = ?', options: ['Green', 'Purple', 'Orange', 'Brown'], correctAnswer: 'Green' },
  { id: 'a-co-03', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'Red + Yellow = ?', options: ['Orange', 'Green', 'Purple', 'Black'], correctAnswer: 'Orange' },
  { id: 'a-co-04', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'What colour is the sky?', options: ['Blue', 'Green', 'Red', 'Yellow'], correctAnswer: 'Blue' },
  { id: 'a-co-05', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'What colour is grass?', options: ['Green', 'Blue', 'Red', 'Purple'], correctAnswer: 'Green' },
  { id: 'a-co-06', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'Which is NOT a primary colour?', options: ['Green', 'Red', 'Blue', 'Yellow'], correctAnswer: 'Green' },
  { id: 'a-co-07', subject: 'Art', topic: 'Colors', ageGroup: [7, 8], difficulty: Difficulty.Easy, question: 'Red + Blue = ?', options: ['Purple', 'Green', 'Orange', 'Brown'], correctAnswer: 'Purple' },

  // Medium (9-10)
  { id: 'a-co-08', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'What are secondary colours?', options: ['Mixed primary colours', 'Primary colours', 'Dark colours', 'Light colours'], correctAnswer: 'Mixed primary colours' },
  { id: 'a-co-09', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'What is a shade?', options: ['Colour + Black', 'Colour + White', 'Colour + Grey', 'Colour + Red'], correctAnswer: 'Colour + Black' },
  { id: 'a-co-10', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'What is a tint?', options: ['Colour + White', 'Colour + Black', 'Colour + Grey', 'Colour + Blue'], correctAnswer: 'Colour + White' },
  { id: 'a-co-11', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'Complementary to Red?', options: ['Green', 'Blue', 'Yellow', 'Purple'], correctAnswer: 'Green' },
  { id: 'a-co-12', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'Complementary to Blue?', options: ['Orange', 'Red', 'Yellow', 'Green'], correctAnswer: 'Orange' },
  { id: 'a-co-13', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'Warm colours are...', options: ['Red, Orange, Yellow', 'Blue, Green, Purple', 'Black, White, Grey', 'Brown, Pink, Gold'], correctAnswer: 'Red, Orange, Yellow' },
  { id: 'a-co-14', subject: 'Art', topic: 'Colors', ageGroup: [9, 10], difficulty: Difficulty.Medium, question: 'Cool colours are...', options: ['Blue, Green, Purple', 'Red, Orange, Yellow', 'Black, White, Grey', 'Brown, Pink, Gold'], correctAnswer: 'Blue, Green, Purple' },

  // Hard (10-11)
  { id: 'a-co-15', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'What is a hue?', options: ['Pure colour', 'Dark colour', 'Light colour', 'Dull colour'], correctAnswer: 'Pure colour' },
  { id: 'a-co-16', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'What are tertiary colours?', options: ['Primary + Secondary', 'Primary + Primary', 'Secondary + Secondary', 'Black + White'], correctAnswer: 'Primary + Secondary' },
  { id: 'a-co-17', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'What is monochromatic?', options: ['One colour scheme', 'Many colours', 'No colour', 'Rainbow'], correctAnswer: 'One colour scheme' },
  { id: 'a-co-18', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'What is value in art?', options: ['Lightness/Darkness', 'Price', 'Size', 'Shape'], correctAnswer: 'Lightness/Darkness' },
  { id: 'a-co-19', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'What is intensity?', options: ['Brightness/Dullness', 'Lightness', 'Colour name', 'Texture'], correctAnswer: 'Brightness/Dullness' },
  { id: 'a-co-20', subject: 'Art', topic: 'Colors', ageGroup: [10, 11], difficulty: Difficulty.Hard, question: 'Who painted Sunflowers?', options: ['Van Gogh', 'Picasso', 'Monet', 'Da Vinci'], correctAnswer: 'Van Gogh' },
];
