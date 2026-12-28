import type { SubjectLessons } from './types';

const lessons: SubjectLessons = {
  3: {
    'Reading fluency and vocabulary': {
      words: ['fluent — reading smoothly, at a steady speed', 'context — the words around a word that help you understand it', 'expression — changing your voice to match the meaning'],
      teach: [
        'Fluent readers group words together. They pause at commas, stop at full stops and make their voice go up for many questions.',
        'If you meet a word you do not know, do not skip it. First sound it out. Then read the whole sentence again and look for clues.',
        'Ask yourself what would make sense there. Swap in your guess and see if the sentence still works.',
      ],
      example: ['Read this: “After the long walk, Tom was famished, so he ate three sandwiches.”', 'Famished may be a new word.', 'The clues are the long walk and the three sandwiches.', 'Tom ate a lot, so famished must mean very hungry.'],
      practice: ['“The path was so narrow that we had to walk in single file.” What does narrow mean? Hint: why could they not walk side by side?', 'Read this twice, first flat and then with feeling: “Look out! The branch is breaking!” Hint: notice the exclamation marks.'],
      check: '“Mia was reluctant to jump in, so she stood at the edge for ages.” What does reluctant mean? Which words helped you?',
    },
    'Retrieval and inference': {
      words: ['retrieve — find a fact that is written in the text', 'infer — work something out from clues', 'evidence — words from the text that prove your idea'],
      teach: [
        'Some answers are right there on the page. Look for a key word from the question, then read that sentence carefully. This is retrieval.',
        'Other answers are hidden. The writer gives clues, and you work out what they mean. This is inference.',
        'Always point to the words that helped you. A good answer often uses the word because.',
      ],
      example: ['Read this: “Sam pulled his hood up and splashed through the puddles to school.”', 'Where was Sam going? To school. That is retrieval, because the text says so.', 'What was the weather like? It was wet. That is inference.', 'The clues are his hood and the puddles.'],
      practice: ['“Priya hid behind her mum and held her hand tightly.” How is Priya feeling? Hint: when might you do this?', '“The shop closes at five.” When does the shop close? Hint: is this retrieval or inference?'],
      check: '“Dad looked at the clock, grabbed his keys and ran to the car.” How do you know Dad is in a hurry? Give two clues.',
    },
    'Spelling patterns': {
      words: ['prefix — letters added to the start of a word', 'suffix — letters added to the end of a word', 'root word — the word you start with'],
      teach: [
        'A prefix changes the meaning of a word. The prefix un means not, so unhappy means not happy. The prefix re means again, so replay means play again.',
        'A suffix goes at the end. Add ly to quick and you get quickly.',
        'Sometimes the root word changes. If it ends in a consonant and then y, change the y to i. Happy becomes happily. Keep the y before ing, so carry becomes carrying. Some short words keep the y before ness and ly too, so shy becomes shyness and shyly.',
        'If a short word ends in one vowel and one consonant, double the last letter before ing or ed. Hop becomes hopping. Never double w, x or y, so play becomes playing.',
        'In a longer word, double the letter only if you say the last part strongly. Begin becomes beginning, but garden becomes gardening. Words that end in one vowel and l are an exception. In British spelling, double the l, so travel becomes travelling.',
      ],
      example: ['Add ed to the word carry.', 'Carry ends in a consonant and then y.', 'Change the y to i, then add ed.', 'The new word is carried.'],
      practice: ['Add a prefix to the word lucky so that it means not lucky. Hint: which prefix means not?', 'Add ing to the word swim. Hint: look at the last two letters.'],
      check: 'Add a suffix to each root word: angry, stop, slow. Say what you changed.',
    },
    'Sentence structure': {
      words: ['noun — a naming word', 'verb — a doing or being word', 'adjective — a word that describes a noun', 'conjunction — a word that joins ideas'],
      teach: [
        'Every sentence needs a verb, and it must make sense on its own. It starts with a capital letter and ends with a full stop, question mark or exclamation mark.',
        'Conjunctions join ideas. Use and, but or or to join two ideas that matter the same amount. Use because, when or if to say why or when something happens.',
        'Choose one good adjective instead of three weak ones. A crooked chimney is easier to picture than a nice big old chimney.',
      ],
      example: ['Join these: “The dog barked. The postman knocked.”', 'Why did the dog bark? Because the postman knocked.', 'The new sentence is: “The dog barked because the postman knocked.”'],
      practice: ['Finish this sentence: “I will wear my boots if…” Hint: when do you need boots?', 'Find the noun, verb and adjective: “The tiny mouse squeaked.” Hint: the noun is the animal.'],
      check: 'Write one sentence about a storm. Use an adjective and the conjunction when.',
    },
    'Speech and apostrophes': {
      words: ['direct speech — the exact words someone says', 'inverted commas — the marks round spoken words, also called speech marks', 'apostrophe — a mark for missing letters or belonging'],
      teach: [
        'Put inverted commas round the words that are spoken. Start the speech with a capital letter. Put the punctuation inside before you close the speech marks.',
        'Start a new line when a new person speaks.',
        'An apostrophe can show missing letters. Do not becomes don’t.',
        'It can also show that something belongs to someone. The girl’s coat means the coat that belongs to the girl.',
      ],
      example: ['Add the missing punctuation to these words: come and see said ben.', 'The spoken words are “come and see”.', 'Add a capital letter, a comma and inverted commas.', '“Come and see,” said Ben.'],
      practice: ['Write “can not” with an apostrophe. Hint: which letters go missing?', 'Add the apostrophe: the dogs tail. There is one dog. Hint: who does the tail belong to?'],
      check: 'Write one line of speech in which someone asks where Lucy’s hat is.',
    },
    'Planning and composing': {
      words: ['plan — ideas noted down before you write', 'draft — your first try at a piece of writing', 'improve — change something to make it better', 'audience — the people who will read it'],
      teach: [
        'Good writing starts with a plan. For a story, note down who, where, the problem and how it is solved.',
        'For non-fiction, choose a heading for each part and list the facts that belong there.',
        'Then write a first draft. Do not worry about making it perfect.',
        'Last, read it aloud. Your ears will find missing words. Change at least one thing to make it better.',
      ],
      example: ['Plan: Zara, at the beach, loses her kite, a seagull helps.', 'Draft: “Zara’s kite went away.”', 'Improve it: “The wind snatched Zara’s kite and carried it over the sea.”', 'The new verb snatched shows how fast it happened.'],
      practice: ['Make a plan for a story about a lost key. Hint: write four short notes.', 'Improve this sentence: “The boy went home.” Hint: how did he go?'],
      check: 'Write the first two sentences of your lost key story. Read them aloud and change one word.',
    },
  },
  4: {
    'Reading for meaning': {
      words: ['evidence — words from the text that support your idea', 'infer — work out something the writer has not said directly', 'main idea — what a text is mostly about'],
      teach: [
        'Reading is more than saying the words. Stop now and then and tell yourself what has just happened.',
        'Look at what characters do and say. Actions show feelings, even when the writer does not name them.',
        'To answer well, make a point, then give evidence. You can copy a few words from the text and put them in inverted commas.',
      ],
      example: ['Read this: “Leo pushed his dinner around the plate and stared at the empty chair.”', 'Point: Leo is sad and is missing someone.', 'Evidence: he does not eat, and he “stared at the empty chair”.', 'The empty chair tells us that someone is not there.'],
      practice: ['“Nadia checked her bag for the fifth time.” How does she feel? Hint: why would you check again and again?', 'What is the main idea of a page about what owls eat, how they hunt and when they feed? Hint: what links the three parts?'],
      check: '“The old gate creaked, and Finn walked a little faster.” How is Finn feeling? Give your evidence.',
    },
    'Vocabulary in context': {
      words: ['context — the words and sentences around a word', 'effect — how words make the reader think or feel', 'simile — comparing two things using like or as', 'synonym — a word with a similar meaning'],
      teach: [
        'Many words have more than one meaning. A bark can be a sound or the outside of a tree. The words around it tell you which one is meant.',
        'Writers choose words for a reason. Whispered, muttered and hissed are all quiet ways of speaking, but each one feels different.',
        'To explain an effect, say what the word makes you picture or feel.',
      ],
      example: ['Look at this: “The wind clawed at the tent.”', 'Clawed is a word for what an animal does.', 'It makes the wind seem like a wild beast that wants to get in.', 'The effect is that the reader feels afraid for the people inside.'],
      practice: ['“The light in the room was dim.” Swap dim for a synonym. Hint: is the room bright or dark?', 'What is the effect of “the lake was as smooth as glass”? Hint: is the water moving?'],
      check: 'Which is stronger, “the crowd shouted” or “the crowd roared”? Explain the effect of the word you choose.',
    },
    'Spelling and handwriting': {
      words: ['homophones — words that sound the same but have different spellings', 'suffix — letters added to the end of a word', 'legible — clear enough to read'],
      teach: [
        'Some words sound the same but look different. Their shows belonging, there shows a place, and they’re means they are.',
        'Some endings sound alike. The end of the word station is spelled t, i, o, n. The end of the word discussion is spelled s, s, i, o, n.',
        'To learn a spelling, look at it, say it, cover it, write it and check it.',
        'Legible handwriting is easy to read. Keep small letters the same height, and leave a space about the width of a small letter o between words.',
      ],
      example: ['Choose the right word: “They left (there, their) bags on the bus.”', 'The bags belong to them.', 'The word for belonging is spelled t, h, e, i, r.', 'They left their bags on the bus.'],
      practice: ['Which is the number, two, too or to? Hint: think of the word twice.', 'Write the word separate. Which letter comes after the p? Hint: there is “a rat” in separate.'],
      check: 'Write one sentence that uses both hear and here. Check that each one is in the right place.',
    },
    'Expanded noun phrases': {
      words: ['noun phrase — a group of words built round a noun', 'pronoun — a word used in place of a noun, such as she, it or they', 'preposition — a word that shows where or when, such as under or after'],
      teach: [
        'A noun phrase tells you more about a noun. Start with a noun, such as castle. Add an adjective before it: the ruined castle. Add detail after it: the ruined castle on the hill.',
        'Put a comma between two adjectives when they both describe the noun in the same way, as in a cold, empty room.',
        'Use pronouns so you do not repeat a name. Check that the reader knows who each pronoun means.',
      ],
      example: ['Expand the noun boat.', 'Add an adjective: the wooden boat.', 'Add a phrase that starts with a preposition: the wooden boat with a torn sail.', 'Put it in a sentence: “The wooden boat with a torn sail drifted away.”'],
      practice: ['Expand the noun cat. Add words before and after it. Hint: use with or under after the noun.', 'Swap the repeated name for a pronoun: “Ella lost Ella’s glove.” Hint: which word shows it belongs to a girl?'],
      check: 'Write a sentence about a market. Include one expanded noun phrase and one pronoun.',
    },
    'Paragraphs and cohesion': {
      words: ['paragraph — a group of sentences about one idea', 'topic sentence — a sentence that tells you what the paragraph is about', 'cohesion — the way ideas link together smoothly'],
      teach: [
        'Start a new paragraph when you change the time, the place, the topic or the person speaking.',
        'Begin with a topic sentence. The sentences after it should all belong to that idea.',
        'Link your ideas with words and phrases such as later that day, however and because of this.',
      ],
      example: ['Topic sentence: “Hedgehogs are busy at night.”', 'Next: “They sniff through gardens, looking for beetles and worms.”', 'Next: “By morning, they are curled up in a nest of leaves.”', 'Every sentence is about what hedgehogs do at night, so they belong together.'],
      practice: ['Which sentence does not belong? “Bees visit flowers. They collect nectar. My bike is red.” Hint: what is the topic?', 'Choose a link for the start of the next paragraph: “…, the storm had passed.” Hint: show that time has moved on.'],
      check: 'Write a topic sentence about your favourite season. Then write two sentences that belong with it.',
    },
    'Punctuation for clarity': {
      words: ['clarity — being easy to understand', 'fronted adverbial — words at the start of a sentence that say when, where or how', 'inverted commas — speech marks', 'possessive apostrophe — a mark that shows belonging'],
      teach: [
        'Punctuation helps the reader. Put a comma after a fronted adverbial: “Before breakfast, we fed the hens.”',
        'In speech, a comma comes before the closing inverted commas when the sentence carries on.',
        'For one owner, put the apostrophe before the s: the boy’s boots. For more than one owner, when the word already ends in s, put it after: the boys’ boots.',
        'Never use an apostrophe just to make a plural. We buy two apples, with no apostrophe.',
      ],
      example: ['Fix this: Later that night the girls tent fell down. There are three girls.', 'Add a comma after the fronted adverbial.', 'There is more than one girl, so the apostrophe goes after the s.', 'Later that night, the girls’ tent fell down.'],
      practice: ['Add a comma: “At the end of the lane we saw a fox.” Hint: which words say where?', 'Where does the apostrophe go in “the teachers desk”, if there is one teacher? Hint: who owns the desk?'],
      check: 'Write a sentence that begins with a fronted adverbial and includes something that belongs to someone.',
    },
  },
  5: {
    'Summarising and inference': {
      words: ['summary — the main points in a few words', 'infer — work out what is suggested but not said', 'justify — give reasons for what you think'],
      teach: [
        'A summary keeps the main ideas and leaves out small details. Ask yourself what matters most in each paragraph.',
        'Use your own words. A summary should be much shorter than the text.',
        'When you infer, be ready to justify it. Two pieces of evidence are stronger than one.',
      ],
      example: ['Read this: “Rain hammered the roof for a third day. The river had crept over the path, and Gran was carrying the photographs upstairs.”', 'Summary: a flood is getting close to the house.', 'Inference: Gran is worried that water will come in.', 'Evidence: the river is over the path, and she is moving things that matter to her.'],
      practice: ['Sum up your favourite film in one sentence. Hint: who wants what, and what gets in the way?', '“‘Lovely,’ said Jack, without looking at the present.” What does Jack really think? Hint: compare what he says with what he does.'],
      check: '“Amir smiled at the judges, but his hands would not stay still.” What can you infer? Justify it with evidence.',
    },
    'Authorial choices': {
      words: ['author — the person who wrote the text', 'structure — how a text is put together', 'presentation — how a text looks on the page', 'imagery — words that build a picture in your mind'],
      teach: [
        'Authors make choices about words, structure and presentation. Each choice changes how we read.',
        'Look at the length of sentences. Short ones can feel tense. Long ones can feel calm, or build up detail.',
        'Look at the order. A story may begin in the middle of the action to make you ask questions.',
        'In non-fiction, headings, lists and bold words help the reader find information.',
      ],
      example: ['Read this: “The corridor was long and dark, and every door along it was closed. Then one opened.”', 'The first sentence is long and builds up the scene.', 'The second is only three words long.', 'The sudden change makes us jump and want to know what is behind the door.'],
      practice: ['Why might a leaflet use bullet points? Hint: think about someone reading in a hurry.', 'What is the effect of ending a chapter with a question? Hint: what do you do next?'],
      check: 'Which opening works better for a scary story, “It was a nice day” or “Something was scratching at the window”? Explain the author’s choice.',
    },
    'Year 5 spelling': {
      words: ['morphology — how words are built from parts', 'etymology — where a word comes from', 'root — the part that carries the main meaning', 'silent letter — a letter you write but do not hear'],
      teach: [
        'Long words are made of parts. Find the root, then look for a prefix and a suffix. Unbelievable is built from un, believe and able.',
        'Word history helps too. Many words with the root aqua, such as aquarium, are about water, because aqua is the Latin word for water.',
        'Some letters are silent. There is a silent k in knight and a silent b in doubt.',
        'Endings can be tricky. If you can hear a whole word first, the ending is often a, b, l, e, as in enjoyable. Words such as possible and terrible end in i, b, l, e. Some words break the pattern, such as sensible, so check in a dictionary.',
      ],
      example: ['Spell the word disappearance.', 'Find the root: appear.', 'Add the prefix dis at the front. That gives one s and two letter p’s.', 'Add the suffix ance at the end: disappearance.'],
      practice: ['Which letter is silent in island? Hint: say it slowly.', 'The Greek word for write or draw is graph. Name two words that use it. Hint: think of pictures and signatures.'],
      check: 'Split the word uncomfortable into a prefix, a root and a suffix. Then write it from memory.',
    },
    'Relative clauses and modality': {
      words: ['relative clause — a part of a sentence that tells you more about a noun', 'relative pronoun — a word such as who, which, that or whose', 'modal verb — a word such as might, should or must', 'adverb of possibility — a word such as perhaps or certainly'],
      teach: [
        'A relative clause adds information about a noun. Use who for people and which for things. Whose shows belonging.',
        'If the clause is only extra information, put commas round it: “My uncle, who lives in Leeds, plays the drums.”',
        'Modal verbs show how certain or how necessary something is. It might rain is less sure than it will rain. You must stop is stronger than you could stop.',
      ],
      example: ['Add a relative clause to “The bridge was closed.”', 'What more can we say about the bridge? It was built in 1890.', 'Use which, because a bridge is a thing.', '“The bridge, which was built in 1890, was closed.”'],
      practice: ['Finish the sentence: “The girl who… won the race.” Hint: say something that helps us know which girl.', 'Put these in order, from least sure to most sure: will, might, should. Hint: try each one with “it … snow”.'],
      check: 'Write a sentence about a dog. Use a relative clause and a modal verb.',
    },
    'Cohesion across paragraphs': {
      words: ['cohesion — how well the parts of a text fit together', 'tense — when the action happens', 'adverbial — words that say when, where, how or how often', 'cohesive device — a word or phrase that links ideas'],
      teach: [
        'A reader should be able to move from one paragraph to the next without getting lost.',
        'Link paragraphs with adverbials of time, place or number: three days later, on the far side, secondly.',
        'You can also pick up an idea from the last paragraph. If one ends with a storm, the next might begin “This storm changed everything.”',
        'Keep your tense the same unless the time really changes. Use pronouns with care, so that it is clear who he, she or they are.',
      ],
      example: ['Paragraph one ends: “The explorers had run out of water.”', 'Paragraph two begins: “Because of this, they turned back towards the river.”', '“Because of this” points back to the lack of water.', '“They” means the explorers. The two paragraphs are linked.'],
      practice: ['Fix the tense: “She opened the box and sees a map.” Hint: make both verbs past tense.', 'Write an opening that links to a paragraph about morning. Hint: move time on, such as “By the afternoon…”.'],
      check: 'Write the last sentence of one paragraph and the first sentence of the next. Underline the words that link them.',
    },
    'Editing for effect': {
      words: ['edit — change your writing to improve it', 'proofread — check for spelling and punctuation mistakes', 'precise — exact', 'redundant — not needed'],
      teach: [
        'Editing has two parts. First improve the ideas and the words. Then proofread for mistakes.',
        'Look for weak words such as went, got, nice and said. Is there a more precise one? Do not change every word, though. Said is often the best choice.',
        'Cut words that do no work. “She nodded her head yes” can be “she nodded”.',
        'Read aloud and listen. Mix short and long sentences.',
      ],
      example: ['First draft: “The man went quickly down the really very dark street.”', 'Went quickly can be one verb: hurried.', '“Really very dark” is too much. Try unlit.', 'Edited: “The man hurried down the unlit street.”'],
      practice: ['Edit this: “It was a big huge dog.” Hint: do you need both adjectives?', 'Find the two mistakes: “Their going to the park on tuesday.” Hint: one is a homophone and one needs a capital letter.'],
      check: 'Rewrite this for a tense moment: “He got the box and he looked in it and it was empty.”',
    },
  },
  6: {
    'Reading analysis': {
      words: ['theme — a big idea that runs through a text, such as courage', 'interpretation — what you think a text means', 'quotation — exact words copied from a text', 'compare — say what is alike and what is different'],
      teach: [
        'A theme is not the same as the plot. The plot is what happens. The theme is what the story says about life.',
        'Build an answer in three steps. Make your point. Give a quotation. Explain how the quotation proves the point.',
        'To compare two texts, choose one thing to look at, such as how each writer describes danger. Use linking words such as both, whereas and however.',
      ],
      example: ['A boy in a story gives his only coat to a stranger, although he is “shaking with cold”.', 'Point: kindness is a theme.', 'Quotation: he is “shaking with cold”.', 'Explain: he needs the coat himself, so giving it away shows that kindness can cost something.'],
      practice: ['Name a theme in a story you know well. Hint: think of friendship, fairness, bravery or change.', 'Poem A calls the sea “a hungry dog”. Poem B calls it “a sleeping giant”. Compare them. Hint: how dangerous does each one feel?'],
      check: '“She locked the letter in the drawer and never spoke of it again.” Give your interpretation and explain your evidence.',
    },
    'Vocabulary and language effect': {
      words: ['connotation — an idea or feeling that a word brings with it', 'metaphor — saying one thing is another', 'personification — giving human qualities to something that is not human', 'tone — the mood or attitude in writing'],
      teach: [
        'Words with similar meanings can feel different. Slim, thin and scrawny all describe size, but scrawny sounds unkind. These feelings are called connotations.',
        'Do not only name a technique. Explain what it does. Saying that something is a metaphor is a start, but the marks are for the effect.',
        'Use exact phrases, such as “this suggests”, “this makes the reader feel” or “this gives the impression that”.',
      ],
      example: ['Look at this: “The city never slept. It muttered and coughed all night.”', 'The writer uses personification. Cities cannot mutter or cough.', 'The sounds are low and unwell, not cheerful.', 'This suggests that the city is noisy, restless and rather unhealthy.'],
      practice: ['What are the connotations of the word prowled? Hint: which animals prowl?', 'Explain the metaphor “the classroom was a beehive”. Hint: what are bees like?'],
      check: 'Compare “sunlight filled the room” with “sunlight pierced the room”. How does each one change the tone?',
    },
    'Spelling and proofreading': {
      words: ['proofread — read carefully to find mistakes', 'convention — an agreed way of doing something', 'homophone — a word that sounds the same as another', 'hyphen — a short line that joins words or parts of words'],
      teach: [
        'Learn patterns, then learn the exceptions. After a soft c, we write e before i when the two letters make an ee sound, as in receive and ceiling.',
        'Some words have e before i without a soft c. Learn these by heart: protein, caffeine, seize, either and neither.',
        'Some endings need care. We write confident and confidence, but important and importance.',
        'Watch out for pairs. Practice is the noun and practise is the verb. Affect is usually a verb, and effect is usually a noun.',
        'When you proofread, go slowly. Try reading the last sentence first, so that you see the words and not the story.',
      ],
      example: ['Find the mistakes: “The rain will effect the match, so we need more practise.”', 'Effect should be a verb here, so write affect.', 'Practise is used as a noun here, so write practice.', '“The rain will affect the match, so we need more practice.”'],
      practice: ['Choose the right spelling: recieve or receive. Hint: look at the letter before.', 'Which word fits: “They walked straight (passed, past) the shop”? Hint: is it a verb here?'],
      check: 'Proofread this: “It is neccessary to seperate the two groups immediatly.” There are three mistakes.',
    },
    'Grammar for purpose': {
      words: ['active voice — the subject does the action', 'passive voice — the action is done to the subject', 'past participle — the verb form that follows have, such as eaten, taken or chosen', 'formal — suitable for serious or official writing', 'subjunctive — a very formal verb form, as in “if I were you”'],
      teach: [
        'In the active voice, the subject does the action: “The dog chased the cat.” In the passive, the action is done to the subject: “The cat was chased by the dog.”',
        'To make the passive, use a form of be, such as was or were. Then add the past participle: was eaten, were taken, was written. It is not always the past tense. We say “was eaten” and not “was ate”.',
        'Use the passive when you do not know who did it, or do not want to say: “The window was broken.”',
        'Formal writing avoids slang and shortened words. Write “we would like to request” and not “we wanna ask”.',
        'The subjunctive appears in very formal writing: “I ask that he be told at once.”',
      ],
      example: ['Change this to the passive: “A volunteer found the lost child.”', 'The child had the action done to them, so begin with the lost child.', 'Add was and the past participle of find, which is found: was found.', '“The lost child was found by a volunteer.”'],
      practice: ['Is this active or passive? “The cakes were eaten before noon.” Hint: do the cakes do the eating?', 'Make this formal: “Can’t come, sorry!” Hint: write it as a full sentence to a head teacher.'],
      check: 'Write two sentences for a news report about a burst water pipe. Use the passive voice in one of them.',
    },
    'Advanced punctuation': {
      words: ['colon — two dots that introduce a list or an explanation', 'semicolon — a dot over a comma that links two closely related sentences', 'dash — a line that adds a strong pause or extra information', 'hyphen — a short line that joins words'],
      teach: [
        'Use a colon to introduce something. The part before it must make sense on its own: “Bring three things: a coat, a torch and a map.”',
        'Use a semicolon between two full sentences that belong together: “The sun set; the bats came out.” Do not use a joining word such as and as well.',
        'Use a dash for a sudden break, or a pair of dashes round extra information.',
        'A hyphen can change the meaning. A man-eating shark is a shark that eats people. A man eating shark is a man having his dinner.',
      ],
      example: ['Punctuate this: Some people love winter others cannot wait for spring.', 'There are two full sentences here, and they are closely linked.', 'No joining word is used, so a semicolon fits.', '“Some people love winter; others cannot wait for spring.”'],
      practice: ['Add a colon: “There is only one answer practise every day.” Hint: where does the explanation begin?', 'Where does the hyphen go in “a well known singer”? Hint: which two words work together before the noun?'],
      check: 'Write one sentence with a colon and one with a semicolon, both about a journey.',
    },
    'Independent composition': {
      words: ['purpose — why you are writing', 'audience — who will read it', 'register — how formal or informal your writing is', 'evaluate — judge what works and what does not'],
      teach: [
        'Before you write, decide on the purpose and the audience. These shape your words, your layout and how formal you are.',
        'Plan the whole piece. Know your ending before you begin.',
        'Draft without stopping too often. Vary how your sentences start and how long they are.',
        'Then evaluate. Does each paragraph earn its place? Change what does not work, and proofread last.',
      ],
      example: ['Task: persuade the council to keep a park open.', 'Audience: councillors, so the register is formal.', 'Plan: why the park matters, who would lose out, what we ask for.', 'Opening: “Every afternoon, more than fifty children play in Mill Park. Without it, they would have nowhere safe to go.”'],
      practice: ['Write a different opening for the same letter, using a question. Hint: make the reader think about their own childhood.', 'How would the same message change on a poster for children? Hint: think about length and tone.'],
      check: 'Choose a change you want in your area. Write the audience, the purpose, three main points and your first sentence.',
    },
  },
};

export default lessons;
