import type { SubjectLessons } from './types';

const lessons: SubjectLessons = {
  3: {
    'Place value to 1,000': {
      words: ['digit — one of the symbols 0 to 9', 'place value — what a digit is worth because of where it sits', 'compare — decide which is bigger or smaller'],
      teach: [
        'A three-digit number is made of hundreds, tens and ones. In 462, the 4 is worth 400, the 6 is worth 60 and the 2 is worth 2.',
        'A zero holds a place. In 507 there are 5 hundreds, no tens and 7 ones. Without the zero it would look like 57.',
        'To compare two numbers, start with the hundreds. If they are the same, look at the tens. If those are the same too, look at the ones.',
      ],
      example: ['Which is bigger, 638 or 683?', 'Both numbers have 6 hundreds, so look at the tens.', '638 has 3 tens and 683 has 8 tens.', '8 tens is more than 3 tens, so 683 is bigger.'],
      practice: ['What is the 9 worth in 295? Hint: which column is it in?', 'Put these in order, smallest first: 541, 514, 451. Hint: start with the hundreds.'],
      check: 'Write the number that has 8 hundreds, 0 tens and 3 ones. Then write a number that is 100 more.',
    },
    'Addition and subtraction': {
      words: ['column method — writing numbers under each other to work them out', 'exchange — swap one ten for ten ones, or one hundred for ten tens', 'inverse — the opposite, as adding is to subtracting'],
      teach: [
        'Look at the numbers before you choose a method. You can do 340 + 200 in your head, because only the hundreds change.',
        'For harder numbers, use columns. Line up the ones, tens and hundreds. Always start with the ones.',
        'When a column adds up to 10 or more, carry one to the next column. When you subtract and the top digit is too small, exchange one from the column to its left.',
      ],
      example: ['Work out 352 − 128.', 'Ones: 2 is smaller than 8, so exchange one ten. Now there are 12 ones. 12 − 8 = 4.', 'Tens: there are 4 tens left. 4 − 2 = 2.', 'Hundreds: 3 − 1 = 2. The answer is 224.', 'Check by adding: 224 + 128 = 352.'],
      practice: ['Work out 246 + 137. Hint: the ones add up to more than 10.', 'Work out 465 − 129. Hint: you will need to exchange one ten.'],
      check: 'A library has 582 books. Children borrow 237. How many books are left? Check your answer by adding.',
    },
    'Multiplication and division': {
      words: ['multiply — add equal groups together quickly', 'divide — share or split into equal groups', 'double — two times as many'],
      teach: [
        'Multiplying counts equal groups. 4 × 3 means 4 groups of 3, which is 12. You can swap the numbers, so 3 × 4 is also 12.',
        'Doubling links the tables. Double the 2 times table to get the 4 times table. Double the 4 times table to get the 8 times table.',
        'Dividing undoes multiplying. If you know 3 × 8 = 24, you also know 24 ÷ 3 = 8 and 24 ÷ 8 = 3.',
      ],
      example: ['There are 6 tables. Each table has 4 chairs. How many chairs are there?', 'This is 6 groups of 4, so work out 6 × 4.', 'Double 6 is 12, and double 12 is 24.', 'There are 24 chairs.'],
      practice: ['Work out 7 × 4, then use it to find 7 × 8. Hint: 8 is double 4.', 'Share 27 stickers between 3 friends. Hint: count up in threes to 27.'],
      check: '32 children get into teams of 8. How many teams are there? Write the multiplication that proves it.',
    },
    'Fractions of shapes and amounts': {
      words: ['fraction — a part of a whole', 'denominator — the bottom number, which tells you how many equal parts', 'numerator — the top number, which tells you how many parts you have'],
      teach: [
        'A fraction only works when the parts are equal. In 3/4, the whole is split into 4 equal parts and we have 3 of them.',
        'To find a fraction of an amount, divide by the bottom number. Then multiply by the top number.',
        'When the top number is 1, a bigger bottom number means a smaller part. 1/8 of a pizza is smaller than 1/3 of the same pizza, because the pizza is cut into more pieces.',
      ],
      example: ['Find 2/5 of 15.', 'Divide by the bottom number: 15 ÷ 5 = 3. So 1/5 is 3.', 'Multiply by the top number: 3 × 2 = 6.', '2/5 of 15 is 6.'],
      practice: ['Find 1/3 of 18. Hint: share 18 into 3 equal groups.', 'Which is bigger, 1/4 or 1/6? Hint: which cake is cut into fewer pieces?'],
      check: 'There are 24 marbles and 3/8 of them are blue. How many marbles are blue?',
    },
    Measurement: {
      words: ['mass — how heavy something is, measured in grams and kilograms', 'volume — how much space a liquid takes up, measured in millilitres and litres', 'unit — what you measure in, such as centimetres'],
      teach: [
        'Choose a unit that fits. A pencil is measured in centimetres, and a playground in metres.',
        'Learn these facts. There are 10 millimetres in 1 centimetre and 100 centimetres in 1 metre. There are 1,000 grams in 1 kilogram and 1,000 millilitres in 1 litre.',
        'There are 100 pence in 1 pound and 60 minutes in 1 hour. Time is not counted in hundreds, so take care.',
        'Before you compare two measurements, change them into the same unit.',
      ],
      example: ['Which is longer, 2 metres or 180 centimetres?', 'Change 2 metres into centimetres: 2 × 100 = 200 centimetres.', '200 centimetres is more than 180 centimetres.', '2 metres is longer.'],
      practice: ['How many grams are in 3 kilograms? Hint: 1 kilogram is 1,000 grams.', 'You pay for a 65p apple with £1. How much change do you get? Hint: £1 is 100p.'],
      check: 'A film starts at 4 o’clock and lasts 90 minutes. What time does it finish?',
    },
    'Shape and angles': {
      words: ['angle — the amount of turn between two lines that meet', 'right angle — a square corner, or a quarter turn', 'parallel — lines that stay the same distance apart and never meet', 'perpendicular — lines that meet at a right angle'],
      teach: [
        'An angle shows how far something has turned. A quarter turn is one right angle. A half turn is two right angles, and a full turn is four.',
        'A 2-D shape is flat. Describe it by its sides and corners. A 3-D shape is solid. Describe it by its faces, edges and vertices. Vertices are the corners.',
        'A rectangle has two pairs of parallel sides. Sides that meet at a corner of a rectangle are perpendicular.',
      ],
      example: ['Describe a cube.', 'It has 6 faces, and every face is a square.', 'It has 12 edges, where two faces meet.', 'It has 8 vertices, or corners.'],
      practice: ['How many right angles are in three quarters of a turn? Hint: a quarter turn is one right angle.', 'Name a 3-D shape with 2 flat circles and 1 curved surface. Hint: think of a tin of beans.'],
      check: 'Name two shapes with four right angles. What is different about them?',
    },
    Statistics: {
      words: ['data — information that has been collected', 'pictogram — a chart that uses pictures to show numbers', 'scale — how much each step or picture is worth', 'axis — a line at the side or bottom of a chart'],
      teach: [
        'Charts help us see information quickly. Before you read one, look at the title, the labels and the scale.',
        'In a pictogram, one picture can stand for more than one thing. If a picture means 2 children, half a picture means 1 child.',
        'In a bar chart, follow the top of the bar across to the numbers. To find how many more, subtract the smaller number from the larger one.',
      ],
      example: ['A pictogram uses one star for 4 books. Ali has 3 stars. Beth has 5 stars. How many more books did Beth read?', 'Ali: 3 × 4 = 12 books.', 'Beth: 5 × 4 = 20 books.', '20 − 12 = 8. Beth read 8 more books.'],
      practice: ['One apple picture means 10 apples. What do four and a half pictures mean? Hint: half of 10 is 5.', 'A bar stops halfway between 6 and 8. What number does it show? Hint: what is in the middle?'],
      check: 'Six children like red, nine like blue and four like green. How many children is that altogether, and how many more like blue than green?',
    },
  },
  4: {
    'Place value to 10,000': {
      words: ['thousand — ten hundreds', 'round — change to a nearby number that is easier to use', 'negative number — a number below zero'],
      teach: [
        'In a four-digit number, each place is worth ten times the place to its right. In 5,283, the 5 is worth 5,000 and the 2 is worth 200.',
        'To round, look at the digit to the right of the place you want. If it is 5 or more, round up. If it is 4 or less, round down.',
        'Counting back past zero gives negative numbers. After 1 and 0 come −1, −2 and −3. A temperature of −5 is colder than −2.',
      ],
      example: ['Round 6,382 to the nearest 100.', 'The hundreds digit is 3, so the answer is 6,300 or 6,400.', 'Look at the tens digit. It is 8, which is 5 or more, so round up.', '6,382 rounds to 6,400.'],
      practice: ['Round 4,719 to the nearest 1,000. Hint: look at the hundreds digit.', 'Put these in order, smallest first: 3,098, 3,908, 3,089. Hint: check the hundreds, then the tens.'],
      check: 'What number is 1,000 less than 7,246? Round your answer to the nearest 10.',
    },
    'Column addition and subtraction': {
      words: ['column — digits lined up by place value', 'carry — move a ten, hundred or thousand to the next column', 'estimate — a sensible rough answer', 'inverse — the opposite operation'],
      teach: [
        'Line up the digits carefully, so that ones are under ones and tens are under tens. Start from the right.',
        'Make an estimate first. For 3,987 + 2,105, think 4,000 + 2,000 = 6,000. If your answer is far from 6,000, look for a mistake.',
        'Check with the inverse. Add to check a subtraction, and subtract to check an addition.',
      ],
      example: ['Work out 5,204 − 1,867.', 'Estimate: 5,000 − 2,000 = 3,000.', 'There are no tens to exchange, so exchange a hundred for ten tens first. Then exchange one ten for ten ones.', 'Ones: 14 − 7 = 7. Tens: 9 − 6 = 3. Hundreds: 11 − 8 = 3. Thousands: 4 − 1 = 3.', 'The answer is 3,337. Check: 3,337 + 1,867 = 5,204.'],
      practice: ['Work out 2,476 + 1,358. Hint: two of the columns carry.', 'Work out 6,003 − 2,451. Hint: exchange a thousand first.'],
      check: 'A stadium has 8,500 seats and 6,274 are taken. How many are empty? Show how you checked.',
    },
    'Times tables and division': {
      words: ['multiple — a number in a times table', 'factor pair — two numbers that multiply to make another number', 'product — the answer when you multiply'],
      teach: [
        'You need to know your tables up to 12 × 12. Use facts you know to find ones you forget. If 5 × 7 = 35, then 6 × 7 is one more 7, which is 42.',
        'Every multiplication gives you two divisions. From 9 × 6 = 54 you get 54 ÷ 9 = 6 and 54 ÷ 6 = 9.',
        'Multiplying by 1 leaves a number the same. Multiplying by 0 always gives 0.',
      ],
      example: ['Pencils come in packs of 12. A school buys 8 packs. How many pencils is that?', 'Split 12 into 10 and 2.', '8 × 10 = 80 and 8 × 2 = 16.', '80 + 16 = 96 pencils.'],
      practice: ['Work out 7 × 9. Hint: find 7 × 10, then take away 7.', 'Find 72 ÷ 8. Hint: how many eights make 72?'],
      check: 'Write all the factor pairs of 36 that you can find.',
    },
    'Fractions and decimals': {
      words: ['equivalent — equal in value', 'tenth — one of ten equal parts, written 1/10 or 0.1', 'hundredth — one of a hundred equal parts, written 1/100 or 0.01', 'decimal point — the dot between whole numbers and parts'],
      teach: [
        'Different fractions can be worth the same. Multiply or divide the top and bottom by the same number. 1/2 is the same as 2/4 and 5/10.',
        'Decimals are another way to write fractions. The first place after the point is tenths. The second place is hundredths. So 0.37 is 3 tenths and 7 hundredths, or 37/100.',
        'Learn these by heart. 1/4 is 0.25, 1/2 is 0.5 and 3/4 is 0.75.',
      ],
      example: ['Which is bigger, 0.6 or 0.58?', 'Compare the tenths first. 0.6 has 6 tenths. 0.58 has 5 tenths.', '6 tenths is more than 5 tenths.', '0.6 is bigger, even though 0.58 has more digits.'],
      practice: ['Fill in the missing number: 1/3 = ?/12. Hint: 3 × 4 = 12, so do the same to the top.', 'Write 7/10 as a decimal. Hint: use the first place after the point.'],
      check: 'Put these in order, smallest first: 0.5, 1/4, 0.09.',
    },
    'Perimeter, area and measures': {
      words: ['perimeter — the distance all the way round a shape', 'area — the amount of space inside a flat shape', 'rectilinear — made only of straight sides that meet at right angles', 'convert — change from one unit to another'],
      teach: [
        'Perimeter is the distance round the edge. Add up every side. It is measured in units such as centimetres.',
        'Area is the space inside. Count the squares, or multiply length by width for a rectangle. It is measured in square units.',
        'To convert, think about which unit is bigger. 1 kilometre is 1,000 metres, so multiply by 1,000 to change kilometres into metres.',
      ],
      example: ['A rectangle is 6 cm long and 4 cm wide. Find its perimeter and area.', 'Perimeter: 6 + 4 + 6 + 4 = 20 cm.', 'Area: 6 × 4 = 24 square centimetres.'],
      practice: ['A square has sides of 5 cm. What is its perimeter? Hint: a square has 4 equal sides.', 'How many metres are in 3.5 km? Hint: half a kilometre is 500 metres.'],
      check: 'A rectangle has an area of 12 squares. Give two different lengths and widths it could have. Which one has the longer perimeter?',
    },
    'Coordinates and symmetry': {
      words: ['coordinates — two numbers that fix a point on a grid', 'axis — a numbered line on a grid; two of them are called axes', 'line of symmetry — a fold line where both halves match', 'translation — sliding a shape without turning it'],
      teach: [
        'Coordinates are written in brackets, with a comma between them. The first number tells you how far to go across. The second tells you how far to go up. The point (3, 5) is 3 across and 5 up.',
        'A line of symmetry cuts a shape into two halves that match like a mirror. A square has 4 lines of symmetry. A rectangle that is not a square has 2.',
        'In a translation, every corner of a shape moves the same way and the same distance.',
      ],
      example: ['Move the point (2, 4) by 3 squares right and 1 square down.', 'Moving right changes the first number: 2 + 3 = 5.', 'Moving down changes the second number: 4 − 1 = 3.', 'The new point is (5, 3).'],
      practice: ['Which point is higher up the grid, (6, 2) or (2, 6)? Hint: the second number tells you how far up.', 'Three corners of a square are (1, 1), (1, 4) and (4, 1). Where is the fourth? Hint: draw it.'],
      check: 'Name a capital letter with one line of symmetry and a capital letter with none.',
    },
    'Charts and time graphs': {
      words: ['discrete data — things you count, such as pets', 'continuous data — things you measure, which change smoothly, such as temperature', 'line graph — points joined with lines to show change'],
      teach: [
        'Use a bar chart for discrete data. You can have 2 pets or 3 pets, but not two and a half.',
        'Use a time graph for something that changes smoothly, such as temperature or height. Time goes along the bottom.',
        'Look at the shape of the line. If it goes up, the amount is rising. If it is flat, nothing is changing. A steeper line means a faster change.',
      ],
      example: ['At 9 o’clock it was 8 °C. At 11 o’clock it was 14 °C. At 1 o’clock it was 17 °C. When did it warm up fastest?', 'From 9 to 11 it rose by 14 − 8 = 6 degrees.', 'From 11 to 1 it rose by 17 − 14 = 3 degrees.', 'It warmed up fastest between 9 and 11 o’clock.'],
      practice: ['Would you use a bar chart or a time graph to show favourite fruits? Hint: do you count it or measure it over time?', 'A line on a time graph is flat from 2 o’clock to 3 o’clock. What does that tell you? Hint: is the amount changing?'],
      check: 'A plant is 5 cm tall in week 1, 9 cm in week 2 and 11 cm in week 3. Describe what the graph would look like.',
    },
  },
  5: {
    'Place value to 1,000,000': {
      words: ['million — one thousand thousands, or 1,000,000', 'power of ten — 10, 100, 1,000 and so on', 'Roman numerals — letters the Romans used for numbers'],
      teach: [
        'Read big numbers in groups of three. In 482,517, read the thousands first: four hundred and eighty-two thousand, five hundred and seventeen.',
        'Each place is worth ten times the place to its right. Moving a digit one place left makes it ten times bigger.',
        'To round, find the place you want and look at the digit to its right. If it is 5 or more, round up.',
        'In Roman numerals, I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1,000.',
      ],
      example: ['Round 367,284 to the nearest 10,000.', 'The ten thousands digit is 6, so the answer is 360,000 or 370,000.', 'The digit to its right is 7, which is 5 or more.', 'Round up to 370,000.'],
      practice: ['What is the 5 worth in 658,021? Hint: which column is it in?', 'Count on from 290,000 in steps of 10,000 until you pass 300,000. Hint: the ten thousands digit changes.'],
      check: 'Put these in order, largest first: 709,300, 79,930, 790,003. Round the largest to the nearest 100,000.',
    },
    'Written calculation': {
      words: ['long multiplication — multiplying by the ones and the tens, then adding', 'short division — dividing one digit at a time', 'remainder — what is left over after dividing', 'operation — adding, subtracting, multiplying or dividing'],
      teach: [
        'In a problem with several steps, decide what you need to find first. Write down each step.',
        'For long multiplication, multiply by the ones. Then put a zero in the ones place and multiply by the tens. Add the two rows.',
        'For short division, work from left to right. Carry any remainder to the next digit.',
        'Think about what a remainder means. If 50 children need cars that hold 4, then 12 cars are not enough. You need 13.',
      ],
      example: ['Tickets cost £23 each and 14 people go. They pay with £400. How much change do they get?', 'Find the cost: 23 × 4 = 92 and 23 × 10 = 230.', '92 + 230 = 322, so the tickets cost £322.', 'Find the change: 400 − 322 = 78. They get £78.'],
      practice: ['Work out 36 × 24. Hint: do 36 × 4, then 36 × 20.', 'Work out 852 ÷ 6. Hint: 8 divided by 6 is 1, with 2 to carry.'],
      check: 'Eggs are packed in boxes of 6. How many boxes are needed for 250 eggs? Explain what you did with the remainder.',
    },
    'Factors, multiples and primes': {
      words: ['factor — a number that divides exactly into another', 'multiple — a number in a times table', 'prime number — a number with exactly two factors, 1 and itself', 'square number — the answer when a number is multiplied by itself'],
      teach: [
        'Factors come in pairs. The factor pairs of 12 are 1 and 12, 2 and 6, and 3 and 4.',
        'Multiples go on for ever. The multiples of 12 begin 12, 24, 36.',
        'A prime number has exactly two factors. 7 is prime. 1 is not prime, because it has only one factor. 2 is the only even prime number.',
        'A square number comes from multiplying a number by itself. 5 × 5 = 25, so 25 is square. We can write it as 5².',
      ],
      example: ['Is 51 a prime number?', 'It is odd, so 2 does not divide into it.', 'Try 3: 3 × 17 = 51.', '51 has factors other than 1 and itself, so it is not prime.'],
      practice: ['List all the factors of 20. Hint: find them in pairs, starting with 1 and 20.', 'Which of these are prime: 9, 11, 15, 19? Hint: try dividing each by 3 and 5.'],
      check: 'Find a number between 30 and 40 that is square. Then find two prime numbers between 30 and 40.',
    },
    'Fractions, decimals and percentages': {
      words: ['per cent — out of 100', 'common denominator — the same bottom number', 'mixed number — a whole number and a fraction together', 'improper fraction — a fraction where the top is as big as the bottom, or bigger'],
      teach: [
        'Fractions, decimals and percentages can show the same amount. 1/2 is 0.5, which is 50%.',
        'Per cent means out of 100. To change a fraction into a percentage, make the bottom number 100. 3/5 is the same as 60/100, so it is 60%.',
        'To add or subtract fractions, make the bottom numbers the same first. Then add or subtract only the top numbers.',
      ],
      example: ['Work out 2/3 + 1/6.', 'Change thirds into sixths: 2/3 = 4/6.', '4/6 + 1/6 = 5/6.', 'The answer is 5/6.'],
      practice: ['Write 9/20 as a percentage. Hint: 20 × 5 = 100.', 'Work out 3/4 − 3/8. Hint: change quarters into eighths.'],
      check: 'Put these in order, smallest first: 45%, 2/5, 0.5.',
    },
    'Measurement and volume': {
      words: ['volume — the space a solid shape takes up', 'capacity — how much a container can hold', 'metric — units such as metres, litres and kilograms', 'imperial — older units such as inches, pints and pounds'],
      teach: [
        'To change to a smaller unit, multiply. To change to a bigger unit, divide. 2.4 km is 2,400 m, and 350 cm is 3.5 m.',
        'Volume is measured in cubes. Count how many small cubes fill a shape. A cuboid 3 cubes long, 2 wide and 2 high uses 12 cubes.',
        'To estimate the area of a wobbly shape on squared paper, count the whole squares. Then count squares that are more than half full.',
        'Some older units are still used. An inch is about 2.5 cm, and a pint is a little more than half a litre.',
      ],
      example: ['A jug holds 1.5 litres. How many 250 ml glasses can it fill?', 'Change litres into millilitres: 1.5 × 1,000 = 1,500 ml.', 'Divide: 1,500 ÷ 250 = 6.', 'It fills 6 glasses.'],
      practice: ['Change 4,250 grams into kilograms. Hint: divide by 1,000.', 'A box is 4 cubes long, 3 wide and 2 high. How many cubes fill it? Hint: find one layer first.'],
      check: 'A ribbon is 2.4 m long. How many pieces of 30 cm can you cut from it?',
    },
    'Angles and transformations': {
      words: ['degree — the unit for measuring angles', 'acute — smaller than a right angle', 'obtuse — bigger than a right angle and smaller than a straight line', 'reflex — bigger than a straight line', 'reflection — a mirror image'],
      teach: [
        'A right angle is 90°. A straight line is 180°. A full turn is 360°.',
        'Before you use a protractor, decide if the angle is acute or obtuse. That tells you which row of numbers to read. Put the centre of the protractor on the corner, and one line on zero.',
        'A reflection flips a shape over a mirror line. Each corner stays the same distance from the line. A translation slides a shape. The size and shape never change.',
      ],
      example: ['Two angles sit on a straight line. One is 125°. What is the other?', 'Angles on a straight line add up to 180°.', '180 − 125 = 55.', 'The other angle is 55°.'],
      practice: ['Is 97° acute, obtuse or reflex? Hint: compare it with 90° and 180°.', 'Three angles meet at a point. Two of them are 150° and 90°. Find the third. Hint: they make a full turn.'],
      check: 'A point is 3 squares to the left of a vertical mirror line. Where is its reflection? Explain how you know.',
    },
    'Line graphs and tables': {
      words: ['line graph — points joined to show how something changes', 'scale — the steps along an axis', 'timetable — a table of times', 'interval — the gap between two values'],
      teach: [
        'Check the scale first. If there are 4 steps between 0 and 20, each step is worth 5.',
        'To read a line graph, go up from the bottom axis to the line. Then go across to the side axis.',
        'You can read between the points, but that is an estimate.',
        'In a table, follow the row and the column until they meet. In a bus timetable, each column is often one bus.',
      ],
      example: ['A bus leaves at 09:48 and arrives at 11:05. How long is the journey?', 'From 09:48 to 10:00 is 12 minutes.', 'From 10:00 to 11:00 is 1 hour.', 'From 11:00 to 11:05 is 5 minutes. The journey takes 1 hour and 17 minutes.'],
      practice: ['An axis goes from 0 to 100 in 5 equal steps. What is each step worth? Hint: divide 100 by 5.', 'A graph shows 12 °C at 2 pm and 7 °C at 6 pm. How far did it fall? Hint: subtract.'],
      check: 'A bath fills to 20 cm in 10 minutes, stays the same for 15 minutes and empties in 5 minutes. Describe the line graph.',
    },
  },
  6: {
    'Place value to 10,000,000': {
      words: ['ten million — written 10,000,000', 'degree of accuracy — how closely you round, such as to the nearest thousand', 'negative number — a number below zero'],
      teach: [
        'Read large numbers in groups of three digits. 6,304,050 is six million, three hundred and four thousand and fifty.',
        'Zeros matter. They keep every other digit in the right place.',
        'To round, look only at the digit to the right of the place you want. Everything after that place becomes zero.',
        'To find the difference between a negative and a positive number, count to zero and then on. From −4 to 9 is 4 + 9 = 13.',
      ],
      example: ['Round 4,856,190 to the nearest hundred thousand.', 'The hundred thousands digit is 8.', 'The digit to its right is 5, so round up.', 'The answer is 4,900,000.'],
      practice: ['Write seven million, twenty thousand and six in digits. Hint: some places need zeros.', 'It is −6 °C at night and 8 °C at noon. What is the difference? Hint: count to zero first.'],
      check: 'A number rounds to 3,500,000 to the nearest hundred thousand. What is the smallest whole number it could be?',
    },
    'Four-operation fluency': {
      words: ['order of operations — the agreed order for working out a calculation', 'brackets — signs that say “do this part first”', 'long division — a written method for dividing by larger numbers', 'common factor — a number that divides into two or more numbers'],
      teach: [
        'Look for a quick way first. 399 × 5 is easier as 400 × 5, take away 5.',
        'Do brackets first. Then multiply and divide. Then add and subtract. So 3 + 4 × 2 is 11, not 14.',
        'For long division, write out some multiples of the number you are dividing by. Then subtract as you go.',
        'Use an estimate to check that your answer makes sense.',
      ],
      example: ['Work out 768 ÷ 24.', 'Useful multiples: 24, 48, 72.', '24 goes into 76 three times, which makes 72. There are 4 left over. Bring down the 8 to make 48.', '24 goes into 48 twice. The answer is 32.', 'Check: 32 × 24 = 768.'],
      practice: ['Work out 20 − 3 × (2 + 4). Hint: brackets first, then multiply.', 'Work out 215 × 32. Hint: do 215 × 2, then 215 × 30.'],
      check: 'A coach holds 52 people. How many coaches are needed for 600 people? Show your method.',
    },
    'Fractions, decimals and percentages': {
      words: ['simplify — write a fraction with the smallest numbers you can', 'common denominator — the same bottom number', 'percentage — an amount out of 100', 'equivalent — equal in value'],
      teach: [
        'To add or subtract fractions, find a common denominator. To multiply fractions, multiply the tops and multiply the bottoms. 1/4 × 1/2 = 1/8.',
        'To divide a fraction by a whole number, multiply the bottom by that number. 1/3 ÷ 2 = 1/6.',
        'To find a percentage, start with 10% by dividing by 10. Use it to build others. 5% is half of 10%, and 20% is double it.',
      ],
      example: ['Find 35% of 80.', '10% of 80 is 8, so 30% is 24.', '5% is half of 8, which is 4.', '24 + 4 = 28. So 35% of 80 is 28.'],
      practice: ['Work out 3/4 + 2/5. Hint: use twentieths.', 'Find 15% of £60. Hint: find 10%, then 5%.'],
      check: 'A £45 coat has 20% off. What is the new price?',
    },
    'Ratio and proportion': {
      words: ['ratio — how much of one thing there is compared with another', 'proportion — how much of the whole something is', 'scale factor — the number you multiply by to make something bigger or smaller', 'simplify — write a ratio with the smallest numbers you can'],
      teach: [
        'A ratio compares parts. If there are 2 red beads for every 3 blue beads, the ratio of red to blue is 2:3.',
        'A proportion compares a part with the whole. With 2 red and 3 blue there are 5 beads, so 2/5 of them are red.',
        'To share in a ratio, add the parts to find how many equal shares there are. Find one share, then multiply.',
        'On a scale drawing, every length is multiplied by the same scale factor.',
      ],
      example: ['Share £30 between Amy and Ben in the ratio 2:3.', 'There are 2 + 3 = 5 shares.', 'One share is 30 ÷ 5 = £6.', 'Amy gets 2 × 6 = £12. Ben gets 3 × 6 = £18.', 'Check: 12 + 18 = 30.'],
      practice: ['Simplify the ratio 12:8. Hint: divide both numbers by 4.', 'A recipe for 4 people uses 300 g of pasta. How much for 6 people? Hint: find the amount for 2 people.'],
      check: 'On a map, 1 cm stands for 5 km. Two towns are 7.5 cm apart on the map. How far apart are they really?',
    },
    Algebra: {
      words: ['variable — a letter that stands for a number', 'formula — a rule written with letters or words', 'equation — a statement that two things are equal', 'sequence — a list of numbers that follows a rule'],
      teach: [
        'In algebra, a letter stands for a number. We write 3n for 3 times n, and n + 5 for five more than n.',
        'To use a formula, swap the letter for its number. If the cost is 4h + 10 and h is 3, the cost is 4 × 3 + 10 = 22.',
        'To solve an equation, undo each step in reverse order. Do the same to both sides.',
      ],
      example: ['Solve 3n + 4 = 19.', 'To undo “add 4”, take away 4. 19 − 4 = 15, so 3n = 15.', 'To undo “times 3”, divide by 3. 15 ÷ 3 = 5, so n = 5.', 'Check: 3 × 5 + 4 = 19.'],
      practice: ['If a = 6, what is 2a − 5? Hint: 2a means 2 times a.', 'Find the next number: 4, 7, 10, 13. Hint: what is added each time?'],
      check: 'Two whole numbers, x and y, add up to 7. Write three pairs they could be.',
    },
    'Geometry and measures': {
      words: ['parallelogram — a four-sided shape with two pairs of parallel sides', 'radius — the distance from the centre of a circle to its edge', 'diameter — the distance across a circle through its centre', 'quadrant — one of the four parts of a coordinate grid'],
      teach: [
        'Angles in a triangle add up to 180°. Angles in a four-sided shape add up to 360°. Angles that are opposite each other where two lines cross are equal.',
        'The area of a triangle is base times height, divided by 2. The area of a parallelogram is base times height.',
        'The volume of a cuboid is length times width times height.',
        'The diameter of a circle is twice its radius.',
        'On a four-quadrant grid, negative numbers go left and down.',
      ],
      example: ['A triangle has a base of 8 cm and a height of 5 cm. Find its area.', 'Base times height: 8 × 5 = 40.', 'Divide by 2: 40 ÷ 2 = 20.', 'The area is 20 square centimetres.'],
      practice: ['Two angles in a triangle are 70° and 65°. Find the third. Hint: they add up to 180°.', 'A box is 5 cm by 4 cm by 3 cm. Find its volume. Hint: multiply all three lengths.'],
      check: 'Plot (−2, 3) in your head, then move it 5 right and 4 down. What are its new coordinates?',
    },
    'Statistics and averages': {
      words: ['mean — the total shared equally between all the values', 'pie chart — a circle split into slices to show parts of a whole', 'sector — a slice of a pie chart', 'average — one number that stands for a set of numbers'],
      teach: [
        'To find the mean, add up all the numbers. Then divide by how many numbers there are.',
        'In a pie chart, the whole circle is everyone. It has 360°, so 180° is a half and 90° is a quarter.',
        'Two pie charts can show different totals. A quarter of 200 people is more than a half of 60 people.',
        'On a line graph, check the scale before you read a value.',
      ],
      example: ['Five friends score 6, 8, 7, 10 and 4. Find the mean.', 'Add: 6 + 8 + 7 + 10 + 4 = 35.', 'There are 5 scores, so divide: 35 ÷ 5 = 7.', 'The mean score is 7.'],
      practice: ['A pie chart shows 80 children. The slice for football is 90°. How many chose football? Hint: 90° is a quarter.', 'Find the mean of 12, 15 and 18. Hint: add them, then divide by 3.'],
      check: 'The mean of four numbers is 9. Three of them are 5, 10 and 12. What is the fourth?',
    },
  },
};

export default lessons;
