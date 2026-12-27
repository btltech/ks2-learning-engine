import type { BankQuestion } from '../types';

/**
 * Several lessons share one broad question pool: "Roman Britain" and "Britain
 * beyond 1066" both draw on "British History". Each entry says which questions
 * from the shared pool really belong to the lesson, so a quiz stays on the
 * topic the child chose. Lessons with a pool of their own need no entry.
 */
const UNIT_FOCUS: Record<string, RegExp> = {
  // Maths
  'Maths|Factors, multiples and primes': /\b(factors?|multiples?|primes?|squared?|cubed?|cube number|composite)\b|[²³]/i,
  'Maths|Angles and transformations': /\b(angles?|degrees|acute|obtuse|reflex|right angle|reflect\w*|translat\w*|rotat\w*|protractor|straight line)\b|°/i,
  'Maths|Shape and angles': /\b(angles?|sides?|faces?|edges?|vert\w+|corners?|triang\w+|squares?|rectang\w+|pentagon|hexagon|octagon|cube|cuboid|sphere|cylinder|cone|pyramid|prism|parallel|perpendicular|polygon|shapes?|quadrilateral)\b/i,
  'Maths|Angles and classifying shapes': /\b(angles?|acute|obtuse|triang\w+|isosceles|scalene|equilateral|quadrilaterals?|parallel\w*|rhombus|trapezium|kite)\b/i,
  'Maths|Perimeter, area and measures': /\b(perimeter|area|convert|kilomet\w+|cm|centimet\w+|met(re|er)s?|km|mm|grams?|kg|kilogram\w*|lit(re|er)s?|ml|millilit\w+|hours?|minutes?|24-hour|clock|£|pounds?|pence)\b/i,
  'Maths|Measurement and volume': /\b(volume|capacity|area|cubic|convert|cm³|lit(re|er)s?|millilit\w+|ml|kilomet\w+|km|perimeter|inch\w*|miles?|pounds?|kg|kilogram\w*|cuboid|square cent\w+)\b/i,

  // English
  'English|Speech and apostrophes': /\b(speech|inverted commas|apostrophes?|speaking|spoken|contraction|belong\w*|possess\w*|said)\b/i,
  'English|Punctuation for clarity': /\b(commas?|inverted commas|apostrophes?|speech|punctuat\w+|full stops?|question marks?)\b/i,
  'English|Advanced punctuation': /\b(semi-?colons?|colons?|dash(es)?|hyphens?|hyphenated|brackets?|parenthesis|bullet)\b/i,
  'English|Expanded noun phrases': /\b(noun|nouns|noun phrase|adjectives?|pronouns?|conjunctions?|determiners?|describ\w+)\b/i,
  'English|Relative clauses and modality': /\b(relative|modal|adverbs?|adverbials?|clauses?|perhaps|might)\b/i,
  'English|Grammar for purpose': /\b(passive|active|formal\w*|informal\w*|subjunctive|clauses?|tense|perfect|progressive|subject|object|synonym|antonym|verbs?|contraction)\b/i,
  'English|Paragraphs and cohesion': /\b(paragraphs?|headings?|sub-?headings?|link\w*|organis\w+|order|structure|beginning|ending|introduc\w+|conclusion|topic sentence|connect\w*)\b/i,
  'English|Cohesion across paragraphs': /\b(paragraphs?|cohes\w+|link\w*|connect\w*|tense|pronouns?|repetition|adverbials?|conjunctions?|flow)\b/i,
  'English|Editing for effect': /\b(edit\w*|improv\w*|revis\w*|proofread\w*|redraft\w*|draft|chang\w+|replac\w+|stronger|mistakes?|check\w*|effect\w*|precise)\b/i,
  'English|Vocabulary in context': /\b(mean\w*|words?|phrase|synonym|simile|metaphor|suggests?|describ\w+|language|dictionary|prefix|suffix|context)\b/i,
  'English|Authorial choices': /\b(authors?|writers?|poets?|effect|simile|metaphor|personification|alliteration|onomatopoeia|imagery|language|atmosphere|mood|words?|phrases?|headings?|tone|suspense)\b/i,
  'English|Vocabulary and language effect': /\b(authors?|writers?|poets?|effect|simile|metaphor|personification|alliteration|onomatopoeia|imagery|language|atmosphere|mood|words?|phrases?|tone|figurative|mean\w*)\b/i,

  // Science
  'Science|Animals including humans': /\b(skelet\w+|bones?|muscles?|joints?|skull|ribs?|ribcage|spine|nutri\w+|diet|vitamins?|protein|carbohydrates?|calcium|food|eat\w*|vertebra\w+|invertebra\w+|exoskeleton)\b/i,
  'Science|Digestion and food chains': /\b(digest\w*|teeth|tooth|incisors?|canines?|molars?|premolars?|stomach|intestines?|oesophagus|saliva|swallow\w*|mouth|tongue|food chains?|producers?|consumers?|predators?|prey|herbivores?|carnivores?|omnivores?|plaque|enamel)\b/i,
  'Science|Human development': /\b(pubert\w*|adolescen\w*|teenage\w*|baby|babies|toddler|childhood|adulthood|old age|elderly|older|pregnan\w*|gestation|foetus|womb|grow\w* up|life ?cycle|life stages?|stage of (human )?life|lifespan|menopause|newborn|infant)\b/i,
  'Science|Circulation and health': /^(?!.*\b(ribs?|ribcage|marrow|stomach)\b).*\b(heart\w*|blood|pulse|arter(y|ies)|veins?|capillar\w+|circulat\w*|lungs?|oxygen|exercis\w+|smok\w+|drugs?|alcohol|lifestyle|vessels?)\b/i,
  'Science|Light and shadows': /\b(shadows?|reflect\w*|mirrors?|opaque|transparent|translucent|dark\w*|sun\w*|light sources?|torch\w*|see)\b/i,
  'Science|Living things and habitats': /\b(habitats?|classif\w+|classification key|keys?|environment\w*|pollut\w+|deforest\w+|litter\w*|vertebrates?|invertebrates?|groups?|mammals?|reptiles?|amphibians?|insects?|birds?|fish|endangered|microhabitat\w*|seasons?|climate)\b/i,
  'Science|Life cycles and reproduction': /\b(life ?cycles?|reproduc\w+|metamorphosis|pupa|larvae?|tadpoles?|caterpillars?|eggs?|pollinat\w+|fertilis\w+|germinat\w+|seeds?|stamen|pistil|ovary|sexual|asexual|bulbs?|cuttings?|offspring|chicks?)\b/i,
  'Science|Classification': /\b(classif\w+|microorganisms?|micro-organisms?|bacteria|fung\w+|virus\w*|kingdoms?|linnaeus|vertebrates?|invertebrates?|mammals?|reptiles?|amphibians?|arachnids?|insects?|species|characteristics?|groups?|yeast|mould|key)\b/i,
  'Science|Electricity and circuits': /\b(volt\w*|cells?|batter(y|ies)|brighter|dimmer|bulbs?|symbols?|components?|circuits?|buzzers?|motors?|resist\w+|switch\w*|current)\b/i,

  // History
  'History|Stone Age to Iron Age': /\b(stone age|bronze age|iron age|palaeolithic|mesolithic|neolithic|mammoths?|skara brae|stonehenge|hill ?forts?|flint|hunter-gatherers?|celts?|roundhouses?|homo|cave paint\w+)\b/i,
  'History|Roman Britain': /\b(romans?|hadrian\S*|boudic\w+|iceni|claudius|caesar|londinium|villas?|picts|legion\w*|centurion)\b/i,
  'History|Anglo-Saxons and Scots': /\b(anglo-saxons?|saxons?|angles|jutes|sutton hoo|scots|picts|kingdoms?|mercia|wessex|northumbria|bede|augustine|columba|after the romans left)\b/i,
  'History|Vikings and Anglo-Saxons': /\b(vikings?|norse\w*|longboats?|longships?|danelaw|danegeld|guthrum|alfred|athelstan|lindisfarne|wedmore|jorvik|edward the confessor|cnut|scandinavia\w*)\b/i,
  'History|Britain beyond 1066': /\b(1066|normans?|william the conqueror|hastings|domesday|magna carta|tudors?|victorians?|queen victoria|industrial|battle of britain|world war|blitz|evacuee\w*|railways?|black death|suffrag\w+|windrush)\b/i,
  'History|Ancient Greece': /\b(greeks?|greece|athen\w*|sparta\w*|democra\w+|olympi\w+|zeus|parthenon|trojan|alexander)\b/i,
  'History|Maya civilisation': /\b(mayas?|mayan|mesoamerica\w*|chich[eé]n|tikal|cacao|glyphs?|ahau)\b/i,
  'History|Working with historical sources': /\b(sources?|evidence|archaeolog\w+|artefacts?|dig|diary|letters?|primary|secondary|site|historians?|excavat\w+|clues?)\b/i,
  'History|Historical interpretation': /\b(sources?|evidence|interpret\w*|historians?|opinions?|bias\w*|primary|secondary|reliab\w+|point of view|viewpoint|propaganda|accounts?)\b/i,

  // Geography
  'Geography|The United Kingdom': /\b(uk|united kingdom|england|scotland|wales|northern ireland|london|edinburgh|cardiff|belfast|britain|british|ben nevis|thames|severn|north sea|irish sea|english channel|snowdon|scafell|lake district)\b/i,
  'Geography|Europe and world regions': /^(?!.*\b(united kingdom|uk|london|edinburgh|cardiff|belfast|northern ireland|ben nevis|english channel)\b).*\b(europe\w*|continents?|oceans?|asia|africa|america\w*|antarctica|australia|oceania|france|spain|germany|italy|portugal|poland|russia|brazil|capital|countr(y|ies)|alps|sahara|amazon)\b/i,
  'Geography|Latitude, longitude and time zones': /\b(latitude|longitude|equator|tropics?|hemispheres?|poles?|arctic|antarctic|meridian|greenwich|time ?zones?|imaginary)\b/i,
  'Geography|Maps and fieldwork basics': /\b(compass|north|south|east|west|symbols?|keys?|maps?|sketch\w*|atlas|globe|fieldwork|observ\w+|tally|aerial|scale)\b/i,
  'Geography|Four- and six-figure grid references': /\b(grid|references?|figure|eastings?|northings?|squares?|ordnance|os map|scale|contour\w*|symbols?|coordinates?)\b/i,
  'Geography|Independent fieldwork enquiry': /\b(fieldwork|surveys?|data|questionnaire|measur\w+|collect\w*|record\w*|graphs?|charts?|conclu\w+|enquiry|sample|tally|sketch\w*|observ\w+|investigat\w+)\b/i,
  'Geography|Rivers and the water cycle': /\b(rivers?|streams?|water cycle|evaporat\w+|condens\w+|precipitat\w+|rain\w*|source|mouth|meanders?|tributar\w+|estuar\w+|deltas?|floodplains?|waterfalls?|erosion|clouds?)\b/i,
  'Geography|Settlements and land use': /\b(settle\w*|villages?|towns?|cit(y|ies)|hamlets?|land use|farm\w*|resident\w+|industr\w+|commercial|urban|rural|population|houses|built)\b/i,
  'Geography|Mountains, volcanoes and earthquakes': /\b(mountains?|volcan\w+|earthquakes?|tectonic|plates?|lava|magma|erupt\w*|crater|tsunami|richter|epicentre|ring of fire|fold|crust|mantle|core)\b/i,
  'Geography|Trade, resources and sustainability': /\b(trad\w+|imports?|exports?|resources?|sustainab\w+|renewable|non-renewable|fossil|energy|fair ?trade|minerals?|goods|recycl\w+|solar|wind power|coal|oil|gas|food miles)\b/i,

  // Art
  'Art|Print and pattern': /\b(print\w*|patterns?|repeat\w*|stamp\w*|tessellat\w+|motif|block|stencils?|lino|symmetr\w+|william morris|tile|layer\w*)\b/i,
  'Art|Line, tone and texture': /\b(lines?|tones?|tonal|textures?|shad\w+|hatch\w*|pencils?|charcoal|smudg\w+|blend\w*|light|dark\w*|rough|smooth)\b/i,
  'Art|Perspective and composition': /\b(perspective|vanishing|horizon|foreground|background|middle ?ground|composition|proportion\w*|viewpoint|focal|rule of thirds|depth|distance|overlap\w*|closer|far away|view ?finder)\b/i,
  'Art|Mixed media': /\b(mixed media|collage|materials?|combin\w+|layers?|fabric|tissue|newspaper|recycled|textures?|glue)\b/i,
  'Art|Sketchbooks and observation': /\b(sketch\w*|sketchbooks?|observ\w+|ideas?|look\w*|draw\w*|journals?|notes?|record\w*|details?)\b/i,
  'Art|Developing a personal response': /\b(ideas?|imagin\w+|feelings?|express\w*|personal|own|original|theme|inspir\w+|develop\w*|experiment\w*|plan\w*|creative|creativity)\b/i,
  'Art|Artists and designers': /\b(artists?|painters?|painted|designers?|architects?|sculptors?|monet|van gogh|picasso|leonardo|mona lisa|starry night|kahlo|hepworth|matisse|turner|style)\b/i,
  'Art|Art across cultures': /\b(aboriginal|african?|islamic|chinese|japan\w*|hokusai|egypt\w*|greek|roman|mexic\w+|kahlo|indian?|rangoli|mehndi|cultures?|cultural|traditions?|traditional|cave|benin|maori|persian|mosaics?|tribal|world)\b/i,
  'Art|Curating and evaluating': /\b(gallery|galleries|museums?|exhibit\w*|curat\w+|display\w*|label|evaluat\w+|opinions?|critics?|critique|improve|visitors?|frame)\b/i,

  // Computing
  'Computing|Repetition and loops': /\b(loops?|repeat\w*|repetition|forever|again|times|iteration)\b/i,
  'Computing|Selection and variables': /\b(variables?|if|else|then|conditions?|selection|score|lives|store\w*|decision)\b/i,
  'Computing|Sequences and algorithms': /\b(sequences?|algorithms?|order|steps?|instructions?|program\w*|commands?)\b/i,
  'Computing|Debugging programs': /\b(debug\w*|bugs?|errors?|mistakes?|fix\w*|wrong|test\w*|correct\w*)\b/i,
  'Computing|Privacy and digital identity': /\b(priva\w+|personal information|identity|digital footprint|passwords?|profiles?|post\w*|photos?|settings|share|sharing|footprint|username|phishing|scam|location)\b/i,
  'Computing|Searching and evaluating': /\b(search\w*|websites?|web page|trust\w*|reliable|results?|keywords?|browser|internet|check\w*|sources?|information|true)\b/i,
  'Computing|Data and information': /\b(data\w*|databases?|spreadsheets?|cells?|records?|fields?|charts?|graphs?|tables?|sort\w*|filter\w*|formula|information|sensors?|store|files?|folders?)\b/i,
  'Computing|Creating and evaluating media': /\b(video|images?|photos?|pictures?|audio|sound|animation|presentation|slides?|edit\w*|audience|layout|fonts?|podcasts?|media|design|publish\w*|feedback|copyright)\b/i,

  // Music
  'Music|Pulse, rhythm and pitch': /\b(pulse|beat|rhythms?|pitch|high|low|tempo|clap\w*|steady|fast\w*|slow\w*|melody)\b/i,
  'Music|Ensemble performance': /\b(ensemble|group|together|others?|part|conductor|listen\w*|choir|band|orchestra|harmony|round|unison|duet|solo)\b/i,
  'Music|Refining performance': /\b(practi[sc]\w+|rehears\w+|improv\w+|feedback|mistakes?|record\w*|expression|dynamics|posture|breath\w*|accura\w+|control|evaluat\w+)\b/i,
  'Music|Performance project': /\b(audience|concert|stage|perform\w*|programme|rehears\w+|nerv\w+|bow|applau\w+|plan\w*|evaluat\w+|conductor)\b/i,
  'Music|Critical listening': /\b(mood|feel\w*|dynamics|tempo|timbre|texture|major|minor|instruments?|composer|crescendo|describ\w+|film|sounds?|louder|quiet\w*|loud)\b/i,
  'Music|Melody and harmony': /\b(melod\w+|harmon\w+|chords?|scales?|notes?|tune|phrases?|pentatonic|major|minor|steps?|leaps?|drone|ostinato|triad)\b/i,
  'Music|Composing with intent': /\b(compos\w+|mood|structure|motif|section|verse|chorus|rondo|ternary|binary|ideas?|notat\w+|improvis\w+|purpose|film|ostinato|effect)\b/i,

  // PE
  'PE|Tactics and decision-making': /\b(tactics?|tactical|strateg\w+|attack\w*|defen\w+|mark\w*|space|pass\w*|opponents?|decisions?|dodg\w+|possession|opposition)\b/i,
  'PE|Fitness and warm-ups': /\b(warm\w*|cool\w*|stretch\w*|stamina|strength|flexib\w+|speed|agility|balance|heart|muscles?|fit|fitness|endurance|aerobic|breath\w*|exercis\w+)\b/i,
  'PE|Lifelong physical activity': /\b(every day|daily|minutes|week\w*|regular\w*|active|activit\w+|lifelong|life|habits?|rest|recover\w*|sleep|plan|health\w*|walk\w*|cycl\w*|screens?)\b/i,

  // D&T
  'D&T|Investigate and design': /\b(users?|research\w*|ideas?|sketch\w*|labels?|annotat\w+|criteria|brainstorm\w*|plan\w*|problems?|questions?|people|need\w*|design\w*)\b/i,
  'D&T|Design innovation': /\b(prototypes?|models?|mock-?ups?|alternative\w*|innovat\w+|invent\w*|improv\w*|cad|computer-aided|different (ideas|ways|solutions)|exploded|cross-section\w*|iterat\w+|test\w*|constraints?|best idea|choose)\b/i,
  'D&T|Food seasonality': /\b(season\w*|spring|summer|autumn|winter|grown|harvest\w*|local\w*|imported|savoury|recipe|cook\w*|reared|caught|farm\w*|vegetables?|fruits?)\b/i,
  'D&T|Food and nutrition': /\b(health\w*|balanced|diet|vitamins?|protein|hygien\w+|wash\w*|safe\w*|eatwell|fruit|vegetables?|knife|chop\w*|bridge|claw|energy|food|ingredients?|nutri\w+|allerg\w+)\b/i,
  'D&T|Mechanical systems': /\b(gears?|pulleys?|cams?|levers?|linkages?|axles?|wheels?|mechanisms?|mechanical|pneumatic\w*|hydraulic\w*|pivot|rotary|followers?|cranks?)\b/i,
  'D&T|Electrical and programmed products': /\b(circuits?|electric\w*|batter(y|ies)|switch\w*|bulbs?|leds?|motors?|buzzers?|program\w*|sensors?|computer\w*|micro:?bit|control\w*|wires?)\b/i,

  // Religious Education
  'Religious Education|Belief in a diverse society': /\b(respect\w*|divers\w+|freedom|differen\w+|discriminat\w+|toleran\w+|prejudice|stereotyp\w+|agree|disagree|rights?|society|humanis\w+|census|non-religious|communit\w+|laws?)\b/i,
  'Religious Education|Comparing belief and practice': /\b(worship\w*|pray\w*|prayers?|service|serv\w+|festivals?|fast\w*|ramadan|pilgrim\w*|charity|zakat|shabbat|sabbath|baptis\w+|holy|sacred|churche?s?|mosques?|synagogues?|mandirs?|gurdwaras?|celebrat\w+|food|symbols?|meditat\w+)\b/i,
  'Religious Education|Religion and ethical decisions': /\b(ethic\w*|moral\w*|decisions?|reasons?|forgiv\w+|justice|fair\w*|environment|charity|golden rule|conscience|consequences?|right|wrong|honest\w*|compassion|humanis\w+)\b/i,
};

export const getUnitFocus = (subject: string, title: string): RegExp | undefined => UNIT_FOCUS[`${subject}|${title}`];

type FocusQuestion = Pick<BankQuestion, 'question' | 'correctAnswer' | 'unit'>;

export const isQuestionOnUnit = (subject: string, title: string, question: FocusQuestion): boolean => {
  if (question.unit) return question.unit === title;
  return getUnitFocus(subject, title)?.test(`${question.question} ${question.correctAnswer}`) ?? true;
};

/** Drop questions from a shared pool that belong to a different lesson. */
export const keepToUnit = <T extends FocusQuestion>(questions: T[], subject: string, title?: string): T[] =>
  title ? questions.filter((question) => isQuestionOnUnit(subject, title, question)) : questions;

export const UNIT_FOCUS_KEYS = Object.keys(UNIT_FOCUS);
