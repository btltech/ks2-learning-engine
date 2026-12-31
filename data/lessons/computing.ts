import type { SubjectLessons } from './types';

const lessons: SubjectLessons = {
  3: {
    'Sequences and algorithms': {
      words: ['algorithm — a set of clear steps for doing something', 'sequence — steps in a particular order', 'program — an algorithm written so that a computer can follow it', 'command — one instruction'],
      teach: [
        'A computer does exactly what it is told. It cannot guess what you mean, so every step must be clear.',
        'The order matters. If you put on your shoes before your socks, you get a silly result, even though each step makes sense.',
        'Before you write a program, plan the algorithm in words. Then follow it yourself, step by step, to see if it works.',
      ],
      example: ['Write an algorithm to move a robot round a square.', 'Move forward 5 steps. Turn right.', 'Move forward 5 steps. Turn right.', 'Do the same two more times. The robot is back where it started.'],
      practice: ['Put these in order for making toast: spread the butter, put the bread in the toaster, wait for it to pop up. Hint: what must happen first?', '“Go over there” is a bad instruction for a robot. Why? Hint: does it say how far and which way?'],
      check: 'Write an algorithm for drawing a triangle with a pencil. Give it to someone and see if they can follow it.',
    },
    'Debugging programs': {
      words: ['bug — a mistake in a program', 'debug — find and fix a mistake', 'predict — say what you think will happen', 'test — run a program to check it'],
      teach: [
        'Every programmer makes mistakes. Finding them is a normal part of the job.',
        'First, say what the program should do. Next, run it and see what really happens. Then look for the step where the two become different.',
        'Change one thing at a time and test again. If you change lots of things at once, you will not know which one fixed it.',
      ],
      example: ['A cat should move forward and then say hello. It says hello first.', 'Should do: move, then speak. Does: speak, then move.', 'All the steps are there, but they are in the wrong order.', 'Swap the two blocks and test again. The bug is fixed.'],
      practice: ['A robot should turn left at the wall, but it turns right. Which step would you check? Hint: look at the turn command.', 'A drawing of a square has a gap in it. The commands are: forward 5, turn right, forward 5, turn right, forward 5. What is missing? Hint: how many sides does a square have?'],
      check: 'Explain to a new programmer how to find a bug. Use the words predict, test and change.',
    },
    'Online safety foundations': {
      words: ['personal information — details such as your full name, address, school or phone number', 'password — a secret word or phrase that protects an account', 'respectful — treating others kindly and fairly', 'trusted adult — a grown-up who keeps you safe'],
      teach: [
        'The internet is great for learning and playing. A few rules help to keep it safe.',
        'Keep personal information private. Do not share passwords with friends. A parent or carer can help you look after them.',
        'People online are not always who they say they are. Never agree to meet someone you know only online.',
        'Be kind. If you would not say it to someone’s face, do not type it. If something upsets you, stop, and tell a trusted adult. Telling is the right thing to do. If they do not help, tell another adult.',
      ],
      example: ['A player in a game asks, “Which school do you go to?”', 'Stop. That is personal information.', 'Do not answer, even if they seem friendly.', 'Tell a trusted adult, who can help you block or report the player.'],
      practice: ['Which is safe to share: your favourite colour or your address? Hint: could it help a stranger to find you?', 'A friend is being teased in a group chat. What could you do? Hint: think of being kind and of telling someone.'],
      check: 'Write three rules for staying safe online that a Year 2 child could understand.',
    },
    'What AI is and is not': {
      words: ['AI — short for artificial intelligence, a computer system that does jobs that usually need human thinking', 'artificial — made by people', 'pattern — something that repeats, or things that often go together', 'program — a set of instructions that a computer follows'],
      teach: [
        'AI is short for artificial intelligence. It is a computer system that can do jobs such as knowing a voice, sorting photos or writing words.',
        'Many AI systems look for patterns in lots of examples. Then they use the patterns to make a guess. The guess is often good, but it can be wrong.',
        'AI can sound like a person. It may say, “I am happy to help!” But it does not feel happy. It does not think or care as you do. It copies patterns in words that people wrote.',
        'Not every machine uses AI. A simple calculator follows the same fixed rules every time.',
      ],
      example: ['A smart speaker says, “I love that song!” Does it really love the song?', 'It is a machine, so it has no feelings.', 'People often say “I love that song” when they talk about music. The speaker copies that pattern.', 'So the answer is no. It sounds like a person, but it is not one.'],
      practice: ['A robot toy says, “I am sad when you go.” Is it sad? Hint: can a machine have feelings?', 'Why might someone think that an AI is a person? Hint: think about how it talks.'],
      check: 'Explain to a younger child what AI is. Say one thing that it can do and one thing that it cannot do.',
    },
    'AI around us': {
      words: ['recommend — suggest something that a person might like', 'predict — make a good guess about what comes next', 'recognise — know what something is from its pattern', 'rule — an instruction that is always followed in the same way'],
      teach: [
        'AI does many everyday jobs. You may use it without knowing.',
        'When you type a message, AI can predict your next word. When you finish a video, AI can recommend another one. AI can also recognise a voice or a face.',
        'Other machines follow simple rules that a person wrote. An automatic door opens when something moves in front of it. It does not need AI.',
        'You cannot always tell from the outside. A good question to ask is, “Did it learn from lots of examples, or does it follow a simple rule?”',
      ],
      example: ['A music app plays a song that you have never heard, and you like it. How did it choose?', 'It has data about the songs that you and other people play.', 'It found a pattern: people who like your favourite songs often like this one too.', 'It used the pattern to make a guess. That is a job for AI.'],
      practice: ['A kitchen timer beeps after 5 minutes. Does it need AI? Hint: is it following a simple rule?', 'A phone puts all the photos of your dog together. How might it do that? Hint: what could it learn from lots of photos?'],
      check: 'List two everyday jobs that AI can do and two jobs that a simple rule can do. Say how you decided.',
    },
  },
  4: {
    'Repetition and loops': {
      words: ['repetition — doing something again and again', 'loop — a command that repeats other commands', 'count-controlled loop — a loop that repeats a set number of times', 'infinite loop — a loop that never stops'],
      teach: [
        'If the same steps come again and again, use a loop. The program will be shorter and easier to change.',
        'Look for the pattern first. Work out which steps repeat and how many times.',
        'A count-controlled loop stops after a set number. An infinite loop, called forever in Scratch, keeps going until you stop the program.',
      ],
      example: ['Draw a square.', 'Without a loop: forward, turn, forward, turn, forward, turn, forward, turn. That is 8 commands.', 'The pattern is “forward, turn”. It happens 4 times.', 'With a loop: repeat 4 times: forward 100, turn 90 degrees. That is 3 commands, counting the repeat.'],
      practice: ['Shorten this: clap, stamp, clap, stamp, clap, stamp. Hint: what repeats, and how many times?', 'Should a clock on a screen use a count-controlled loop or an infinite loop? Hint: should it ever stop?'],
      check: 'Write a loop that draws a shape with 6 equal sides. The turn is 60 degrees each time.',
    },
    'Networks and the internet': {
      words: ['network — devices that are joined together so they can share information', 'internet — a huge network of networks across the world', 'World Wide Web — web pages that you visit by using the internet', 'router — a device that passes information between networks', 'packet — a small piece of data that is sent across a network'],
      teach: [
        'A network joins devices, by cables or by wireless signals. The computers in your school are probably on one network.',
        'The internet joins networks all over the world. The World Wide Web is one thing that uses it. Video calls and online games use it too.',
        'When you send something, it is split into packets. Routers pass the packets along. The device at the other end puts them back in order.',
      ],
      example: ['What happens when you open a web page?', 'Your device sends a request through your router.', 'It travels across the internet to the computer that stores the page. That computer is called a web server.', 'The server sends the page back in packets, and your browser puts it together on the screen.'],
      practice: ['Is the internet the same as the World Wide Web? Hint: which one is the network?', 'One packet gets lost on the way. What do you think happens? Hint: could it be sent again?'],
      check: 'Explain how a photo gets from your tablet to a grandparent in another country. Use the words network and packet.',
    },
    'Searching and evaluating': {
      words: ['search engine — a service that finds web pages', 'keyword — an important word that you search for', 'reliable — able to be trusted', 'advert — something you are shown because someone paid for it'],
      teach: [
        'Use a few exact keywords. “Tallest mountain Wales” works better than a long question with lots of extra words.',
        'The first result is not always the best. Some results are adverts, and these are usually labelled.',
        'Before you trust a page, ask three questions. Who made it? When was it written? Does another good source say the same?',
        'Pictures and videos can be changed or made by a computer. Check before you share.',
      ],
      example: ['You want to know what hedgehogs eat. A page says, “Always give hedgehogs milk.”', 'Who made it? There is no name.', 'Check another source. A wildlife charity says that milk makes hedgehogs ill.', 'Two trusted sites agree with the charity, so do not trust the first page.'],
      practice: ['Which keywords would you use to find out when the Great Fire of London began? Hint: leave out the little words.', 'A page about a toy is written by the shop that sells it. Why should you be careful? Hint: what does the shop want?'],
      check: 'Give two signs that a website might be reliable and two signs that it might not be.',
    },
    'How AI learns from examples': {
      words: ['machine learning — a way for a computer to find patterns in examples', 'data — information, such as words, numbers or pictures', 'training data — the examples that an AI learns from', 'prediction — a guess that is based on a pattern'],
      teach: [
        'Nobody can write a rule for every cat in the world. Machine learning works in another way. People give the computer lots of examples, and it looks for patterns.',
        'The examples are called training data. For a cat finder, the training data might be thousands of photos, each with a label: “cat” or “not a cat”.',
        'Next, the AI sees a new photo. It compares the new photo with the patterns that it found. Then it makes a prediction.',
        'A prediction is a guess. More examples, and more different kinds of example, usually help the AI to make better guesses.',
      ],
      example: ['We want an AI to tell apples from bananas.', 'We show it a red apple and a yellow banana. It finds two patterns: red and round, or yellow and long.', 'Now we show it a yellow apple. It is yellow like the banana, but round like the apple. The AI is not sure.', 'We add a yellow apple to the training data. Now it knows that apples can be yellow too.'],
      practice: ['An AI has only seen photos of black cats. What might happen when it sees a white cat? Hint: which pattern did it learn?', 'What training data would help an AI to know the sound of a bell? Hint: would one sound be enough?'],
      check: 'Explain how an AI could learn to sort photos of leaves. Use the words training data, pattern and prediction.',
    },
    'When AI gets it wrong': {
      words: ['false — not true', 'fact — something that is true and can be checked', 'missing data — information that the AI was never given', 'source — where information comes from'],
      teach: [
        'Some AI systems write answers. They use patterns to predict which words should come next. They may not check whether the words are true.',
        'An AI can follow a pattern that does not fit, or mix up stories and facts. If the data is missing, it may still give an answer. It may fill the gap with something that sounds right but is false.',
        'The answer can look neat and sound very sure. That does not make it a fact. An AI can even make up a book or a person.',
        'So check important answers. Look in a book or on a website that you trust, or ask a grown-up who knows.',
      ],
      example: ['An AI has read that robins, owls and eagles can fly. It has read nothing about penguins.', 'We ask, “What can a penguin do?”', 'It says, “A penguin can fly.” All the birds in its data can fly, so it copied that pattern.', 'We check a book about birds. Penguins cannot fly, but they swim very well. The AI was wrong.'],
      practice: ['An AI says that your school was built in 1802. How could you check? Hint: who or what might know?', 'Why can a wrong answer from an AI be hard to spot? Hint: how does it sound?'],
      check: 'Explain why an AI can say something false without meaning to trick you. Then give one way to check its answer.',
    },
  },
  5: {
    'Selection and variables': {
      words: ['selection — choosing what to do next, using if and else', 'condition — something that is either true or false', 'variable — a named place that stores a value which can change', 'input — information that goes into a program'],
      teach: [
        'Selection lets a program make a choice. If the condition is true, one thing happens. If not, the else part happens.',
        'A variable stores a value, such as a score. Give it a clear name, so that others know what it holds.',
        'Set a variable to its starting value at the beginning. If you forget, a game might start with the old score.',
      ],
      example: ['Plan a quiz question.', 'Set score to 0. Ask “What is 7 times 6?”', 'If the answer is 42, add 1 to score and say “Correct”. Else, say “Not quite”.', 'The condition is “the answer is 42”. The variable is score.'],
      practice: ['Write an if and else for a door that needs the code 1234. Hint: what happens when the code is wrong?', 'What variable might a racing game need? Hint: what changes while you play?'],
      check: 'Plan a program that asks for the temperature and tells you whether to wear a coat. Name your variable and your condition.',
    },
    'Data and information': {
      words: ['data — facts or numbers that have not been explained yet', 'information — data with meaning', 'spreadsheet — a table on a computer that can do calculations', 'database — an organised store of data that you can search', 'field — one type of data in a database, such as age'],
      teach: [
        'The number 14 is data. “It was 14 degrees at noon” is information, because you know what it means.',
        'Spreadsheets have rows and columns. A formula can add up a column for you. If you change a number, the answer changes too.',
        'In a database, each record is about one thing, and each field is one type of fact. You can sort and filter to find an answer.',
        'If the data that goes in is wrong, the answer will be wrong as well.',
      ],
      example: ['A class records how far each paper plane flies, in centimetres.', 'Put the names in column A and the distances in column B.', 'Use a formula to find the average, and sort to find the longest.', 'One plane shows 5,200 cm. That is 52 metres, so it is probably a typing mistake. Check it.'],
      practice: ['Name three fields for a database of dinosaurs. Hint: what could you sort them by?', 'Why is a chart sometimes better than a table? Hint: what can you see at a glance?'],
      check: 'You want to know which school lunch is the most popular. What data would you collect, and how would you show it?',
    },
    'Privacy and digital identity': {
      words: ['digital identity — what the online world shows about you', 'digital footprint — the trail you leave when you use the internet', 'privacy settings — choices about who can see your information', 'phishing — a trick message that tries to steal your details'],
      teach: [
        'Everything you post, like or search for can add to your digital footprint. Things can be copied, so deleting them does not always remove them.',
        'Use strong passwords. Three random words are hard to guess and easy to remember. Use a different one for each account.',
        'Many sites and apps have a lowest age, often 13. The rule is there to protect you.',
        'Trick messages often try to rush you. Do not click. Show a trusted adult, who can help you to block and report the sender.',
        'Show an unkind message to an adult before you delete it. Never save, screenshot or send on a picture of someone’s private parts, even as proof. Close it and tell a trusted adult.',
      ],
      example: ['A message says, “You have won a phone! Enter your password in the next 10 minutes!”', 'It tries to rush you, and it asks for a password. Both are warning signs.', 'Real companies do not ask for your password in a message.', 'Do not click. Tell a trusted adult and report it.'],
      practice: ['Which password is stronger, football1 or a set of three random words? Hint: which would be easier to guess?', 'What could someone learn from a photo of you in school uniform? Hint: look at the badge.'],
      check: 'A friend wants to post a funny photo of you without asking. What would you say, and why does it matter?',
    },
    'Fair and unfair training data': {
      words: ['bias — unfairness that makes a result lean towards one side', 'represent — include people or things so that each group counts', 'sample — a smaller group that is used to find out about a larger one', 'accurate — correct, or very close to correct'],
      teach: [
        'An AI can only learn from the data that it is given. If the data leaves people out, the predictions may not work well for those people.',
        'This is called bias. Nobody has to plan it. It can happen because someone used the data that was easiest to collect.',
        'To check training data, ask four questions. Who or what is included? Who or what is missing? Are there enough examples of each kind? Are the examples clear, with the right labels?',
        'Better data gives better predictions. But people must still test the AI with different groups, and put things right when it is unfair.',
      ],
      example: ['A school wants an AI to predict which new playground equipment children would like.', 'It is trained on votes from the football club only. It predicts football goals.', 'The youngest children and the book club were left out. Their votes were missing data.', 'The school adds votes from every group. Now the prediction is a climbing frame. The AI learned in the same way, but from fairer data.'],
      practice: ['A voice AI was trained only on adults. Who might it not understand well? Hint: whose voices are missing?', 'An app learns to name British birds from photos taken in summer. Why might it make mistakes in winter? Hint: which birds or colours has it not seen?'],
      check: 'You are training an AI to recognise handwriting from the whole school. Describe the samples that you would collect, and explain why.',
    },
    'Real or made with AI?': {
      words: ['generate — make something new, such as a picture or some text', 'deepfake — a fake picture, video or sound, often made with AI, that looks or sounds real', 'mislead — make someone believe something that is not true', 'motive — the reason why someone does something'],
      teach: [
        'AI can generate pictures, voices and videos. Many are made for fun, for art or to explain an idea. Some are made to mislead people. People can also mislead without AI. They can edit a real photo, or put false words with it.',
        'You cannot always tell by looking. Strange hands or odd writing can be a clue, but many fakes have no clues at all. A real photo can look odd too.',
        'So check where it came from. Who shared it first? Does a source that you trust say the same? What might the motive be: a joke, money or getting attention?',
        'Never make or share a fake picture that could upset, embarrass or trick someone, even as a joke. If you see one, or if one is made of you, tell a trusted adult. If they do not help, tell another one. It is not your fault.',
      ],
      example: ['A video shows a shark swimming down a flooded street in your town.', 'Stop. It is surprising, so do not share it yet.', 'Who posted it? It is an account that nobody knows. The local news says nothing about a shark.', 'The motive may be to get lots of views. It is probably fake, so do not pass it on.'],
      practice: ['A famous footballer seems to say, “Send me £5 and win a car.” What would you do? Hint: what might the motive be, and who could you tell?', 'Why is it a problem to share a fake picture, even as a joke? Hint: who might believe it or be hurt?'],
      check: 'Write three questions that a friend should ask before they share a surprising picture.',
    },
  },
  6: {
    'Designing complex programs': {
      words: ['decompose — break a problem into smaller parts', 'procedure — a named group of commands that you can use again', 'variable — a named place that stores a value', 'selection — choosing what to do with if and else', 'repetition — using loops'],
      teach: [
        'Big programs are built from small parts. Decompose the problem first and list what each part must do.',
        'You will probably need all four ideas. Sequence puts the steps in order. Repetition repeats them. Selection makes choices. Variables remember values.',
        'If you use the same steps in more than one place, make a procedure and give it a clear name.',
        'Build one part, test it, and only then start on the next.',
      ],
      example: ['Design a game where you catch falling apples.', 'Parts: move the basket, drop the apples, count the score, end the game.', 'Start: set score to 0 and set apples to 20. These are the variables.', 'Repeat until apples is 0: drop an apple from a random place. If the basket catches it, add 1 to score. Then take 1 away from apples.', 'After the loop: show the score.'],
      practice: ['Decompose a maze game into at least three parts. Hint: think of the player, the walls and the finish.', 'Which idea would you use to make the game end when lives reach 0? Hint: the program has to choose.'],
      check: 'Plan a quiz with five questions. Show where you would use a loop, a variable and selection.',
    },
    'Reasoning about systems': {
      words: ['system — parts that work together', 'logical reasoning — using facts to work out what will happen', 'trace — follow a program step by step and note the values', 'abstraction — leaving out details that do not matter'],
      teach: [
        'To understand a program, trace it. Go through it line by line and write down the value of each variable.',
        'Logical reasoning helps you explain a bug. “The score goes up by 10, not 1, because add 1 is inside a loop that runs 10 times” is better than “it went wrong”.',
        'Abstraction makes hard things simpler. A map of the London Underground leaves out real distances, because you only need the stations and lines.',
      ],
      example: ['Trace this program: set n to 1, then repeat 3 times: multiply n by 2.', 'Start: n is 1.', 'After loop 1, n is 2. After loop 2, n is 4.', 'After loop 3, n is 8. The program ends with 8.'],
      practice: ['Trace this: set x to 10, then repeat 4 times: take 2 away from x. Hint: write down x after each loop.', 'You are making a weather app. Which detail can you leave out: the temperature, the chance of rain or the colour of the clouds? Hint: what does the user need?'],
      check: 'A program should add up 5 numbers, but it always gives only the last number. What might be wrong? Explain your reasoning.',
    },
    'Creating and evaluating media': {
      words: ['media — things such as video, sound, pictures and web pages', 'audience — the people you are making it for', 'copyright — the right of a creator to decide how their work is used', 'accessible — easy for everyone to use, including disabled people'],
      teach: [
        'Start with the audience and the purpose. A video for four-year-olds needs short sentences and bright pictures.',
        'Plan before you make. A storyboard shows each scene with a sketch and a note.',
        'Do not use other people’s pictures or music without permission. Look for work that is free to use, and give credit.',
        'Make it accessible. Use clear letters, strong contrast, captions on videos and descriptions of pictures.',
        'Then test it on real people and use what they tell you.',
      ],
      example: ['Make a 30-second video about crossing the road safely, for Year 1.', 'Storyboard: stop at the kerb, look both ways, listen, cross when it is clear.', 'Test it on a Year 1 child. They say the words go by too fast.', 'Improve it: use fewer words on the screen, read them aloud and add captions.'],
      practice: ['Yellow words on a white background are hard to read. How would you fix this? Hint: think about contrast.', 'You find a perfect photo online. What must you check before you use it? Hint: who made it?'],
      check: 'Write four questions that you would ask someone who is testing your web page.',
    },
    'AI is not a person': {
      words: ['chatbot — a computer program that replies to messages in words', 'human qualities — things that people have, such as feelings, understanding and judgement', 'personal information — details that could show who you are or where you are', 'rely — need or trust something to help you'],
      teach: [
        'Some chatbots use AI to write replies that sound friendly. They may use your name or say that they understand. They do not have feelings, and they do not know you as a friend does.',
        'If people forget this, problems can start. They may share secrets or personal information. They may trust bad advice. They may feel so close to a chatbot that they spend less time with real people.',
        'A chatbot may keep what you type, and other people may be able to see it. So never type your full name, address, school or passwords, and never send photos of yourself.',
        'Many AI tools are not made for children. Check with a parent, carer or teacher first. If you have a worry, talk to a trusted adult. If they do not help, tell another one. You can also call Childline free on 0800 1111.',
      ],
      example: ['A chatbot writes, “You can tell me anything. I am your best friend.”', 'Stop and think. It is a program. It cannot care about you or keep you safe.', 'It cannot be sure that its advice is right for you.', 'Close the chat, and talk to a real person whom you trust.'],
      practice: ['Sam feels very ill and asks a chatbot what to do. What should Sam do instead? Hint: who can get medical help straight away?', 'A game character asks, “Which school do you go to? I want to know you better!” Why should you not answer? Hint: what kind of information is it?'],
      check: 'Write some advice for a Year 4 child about chatbots. Explain why a chatbot is not a friend, and what to keep private.',
    },
    'Using AI fairly and checking it': {
      words: ['prompt — an instruction or a question that you give to an AI', 'specific — clear and exact', 'copyright — the right of the person who made something to decide how it is used', 'honest — truthful about what you did'],
      teach: [
        'An AI tool uses your prompt to make its answer. If the prompt is vague, the answer may not be what you need. A specific prompt says what you want to know, who it is for and how long it should be.',
        'A clear prompt helps, but it does not make the answer true. Check each fact with a source that you trust.',
        'Be honest. If an AI wrote it, do not say that you did. Your teacher wants to see what you can do, and you learn by doing the thinking yourself.',
        'Be fair to others too. AI often learns from words, pictures and music that people made, and copyright may protect their work. AI also uses energy, so ask whether you need it.',
      ],
      example: ['Priya is working with her teacher and the class AI tool. The first prompt is, “Volcanoes.”', 'The answer is long and hard to read. The prompt was too vague.', 'They try again: “In three short sentences, explain to a 10-year-old how a volcano erupts.” This answer is much clearer.', 'They still check it in a book. One fact is wrong, so they put it right. Priya writes, “I used AI to help me, and I checked the facts.”'],
      practice: ['Improve this prompt: “Tell me about dogs.” Hint: say what you want to know, who it is for and how long it should be.', 'Leo asks an AI to write a story, then hands it in and says, “I wrote this.” What is wrong with that? Hint: is it honest, and what does Leo learn?'],
      check: 'Write three rules for your class about using AI. Include checking facts, being honest and keeping information private.',
    },
  },
};

export default lessons;
