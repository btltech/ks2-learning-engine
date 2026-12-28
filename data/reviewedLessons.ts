import { getCurriculumUnit } from './curriculumSequences';
import { getFixedLesson, lessonText } from './lessons';

const PSHE_EXPLANATIONS: Record<string, { vocabulary: string[]; explanation: string; more?: string[]; practice: string[]; challenge: string }> = {
  'Friendship and respect': {
    vocabulary: ['respect — treating people as valuable', 'boundary — a limit that helps someone feel safe', 'trust — feeling able to rely on someone'],
    explanation: 'A healthy friendship includes kindness, honesty and respect. Friends can disagree, but they should listen and avoid pressure or cruelty. You are allowed to set a boundary, and a good friend should respect it. Tell a trusted adult if a friendship makes you feel frightened, controlled or unsafe.',
    practice: ['Name two qualities of a healthy friendship.', 'What could you say if a friend crosses a boundary?'],
    challenge: 'Explain why apologising and changing your behaviour are both important after hurting someone.',
  },
  'Understanding emotions': {
    vocabulary: ['emotion — a feeling such as joy, worry or anger', 'strategy — a planned way to handle something', 'trusted adult — an adult who listens and helps safely'],
    explanation: 'All emotions are valid, but some actions can hurt people. Pause, name the feeling and choose a safe response such as slow breathing, taking space or talking to a trusted adult. Strong feelings usually become easier to manage when we notice them early.',
    practice: ['Name a body clue that might show someone is worried.', 'Choose one safe strategy for managing anger.'],
    challenge: 'Create a three-step plan for a moment when a feeling becomes overwhelming.',
  },
  'Staying safe online': {
    vocabulary: ['personal information — details that identify you', 'privacy — control over who can access information', 'report — tell a trusted person or service about a concern'],
    explanation: 'Keep passwords and identifying details private. People online may not be who they claim to be, so never arrange to meet an online contact without a trusted adult. If something feels wrong, stop, do not reply, and tell a trusted adult straight away. They can help you to block and report the person. You will not be in trouble for asking for help.',
    more: ['If a message is unkind or frightening, show it to a trusted adult before you delete it. The adult can decide what to keep and who to tell.', 'Pictures of private parts are different. Never take, save, screenshot or send one, even as proof. Close it and tell a trusted adult what you saw. If someone asks you for a picture like this, say no and tell an adult. It is not your fault.'],
    practice: ['List two details that should stay private.', 'A worrying message arrives. What should you do first, and who could help you?'],
    challenge: 'Explain why a message from a familiar account might still need checking.',
  },
  'Families and relationships': {
    vocabulary: ['family — people who care for and support one another', 'relationship — a connection between people', 'respect — recognising another person’s dignity and choices'],
    explanation: 'Families can look different, and no single family structure is the only correct one. Healthy relationships involve care, safety, honesty and respect. Nobody should be made to feel ashamed because their family is different from someone else’s.',
    more: ['Your body belongs to you. You can say no to a hug or a touch that you do not want. Your private parts are the parts that your underwear covers. Nobody should ask to see, touch or photograph them, and nobody should ask you to look at theirs.', 'Sometimes a child needs care. A parent or carer may help you to wash or put on cream. A doctor or nurse may need to check a part of your body. They should tell you why, and a parent or another adult you trust can stay with you. You can ask questions, and you can ask them to stop. Care like this is never a secret.', 'Never keep a secret that makes you feel worried or unsafe. It is never your fault. Tell a trusted adult, and keep telling until someone helps. You can also call Childline free on 0800 1111.'],
    practice: ['Name two features of a caring relationship.', 'How can you show respect when someone’s family is different from yours?'],
    challenge: 'Explain why actions are a better sign of a healthy relationship than appearances.',
  },
  'Growing up and body safety': {
    vocabulary: ['private parts — the parts of your body that your underwear covers', 'vulva — the outside private parts of a girl', 'vagina — the passage inside a girl’s body that leads to the womb', 'penis — the outside private part of a boy, which urine passes through', 'testicles — two small, oval parts behind the penis, inside a bag of skin called the scrotum', 'puberty — the time when a child’s body changes into an adult’s body', 'period — a few days, about once a month, when a little blood leaves the womb through the vagina'],
    explanation: 'Every part of your body has a proper name. The right names help you to look after your body. They also help you to tell an adult exactly what is wrong if something hurts or worries you.',
    more: ['Girls have a vulva on the outside and a vagina inside. Boys have a penis and testicles. Everyone has nipples and a bottom. Bodies come in many shapes, sizes and colours, and that is normal.', 'Puberty often starts between the ages of 8 and 14. People grow taller, sweat more and grow hair in new places. Feelings may be stronger too. Nobody can choose when it starts.', 'Periods often start at about 12. Some girls start at 8 or 9, and others start later. A period lasts for a few days. It is healthy, and it does not mean that you are hurt. Some people have a tummy ache.', 'A pad or period pants soak up the blood. Change a pad every few hours and wash your hands. Put a used pad in a bin, not down the toilet. If a period starts at school, tell a teacher or the school nurse. They can help you to get a pad.', 'Your body belongs to you. Nobody should ask to see, touch or photograph your private parts. A parent, carer, doctor or nurse may need to help you to stay clean or well. They should tell you why, and it is never a secret. If anything worries you, tell a trusted adult or call Childline free on 0800 1111.'],
    practice: ['Why is it useful to know the proper names for parts of your body?', 'What could someone keep in a small bag to be ready for a period at school?'],
    challenge: 'A friend is worried because their body is changing before everyone else’s. What could you say to help?',
  },
  'Conflict and repair': {
    vocabulary: ['conflict — a serious disagreement', 'compromise — an agreement where each side adjusts', 'repair — actions that rebuild trust'],
    explanation: 'Disagreement is normal. A safe response is to pause, listen, explain your view without insults and look for a fair solution. If someone is being threatened, bullied or repeatedly controlled, it is not an ordinary disagreement and a trusted adult should help.',
    practice: ['Rewrite an angry accusation as a calm “I” statement.', 'When should an adult help with a conflict?'],
    challenge: 'Describe the difference between an apology and repairing harm.',
  },
  'Money choices': {
    vocabulary: ['need — something necessary', 'want — something desirable but not essential', 'budget — a plan for money'],
    explanation: 'Money is limited, so choices involve trade-offs. A simple budget separates needs, saving and optional spending. Advertising is designed to influence choices, so it is sensible to pause, compare and check before buying.',
    more: ['Money spent online is real money. Coins, outfits and mystery boxes in games can soon add up. With a mystery box, you pay before you know what you will get, so you may get nothing you want. Ask the adult who pays before you buy anything.', 'Some offers are tricks, called scams. “Free” game money may be a way to steal a password or bank details. Never share these, and never move money for someone else. If something goes wrong, tell an adult quickly, because the bank may be able to help.'],
    practice: ['Sort three example purchases into needs and wants.', 'Give one reason to save part of your money.'],
    challenge: 'Create a simple budget for £10 and explain your priorities.',
  },
  'Identity and belonging': {
    vocabulary: ['identity — the qualities and experiences that shape a person', 'belonging — feeling accepted and included', 'discrimination — unfair treatment based on who someone is'],
    explanation: 'People have many parts to their identity and deserve equal dignity. Difference is normal and can strengthen a community. If you notice unfair treatment, seek help, support the person safely and avoid joining in.',
    practice: ['Name two things that can be part of someone’s identity.', 'What is one safe way to respond to unfair treatment?'],
    challenge: 'Explain how a group can help everyone feel that they belong.',
  },
  'Health and wellbeing': {
    vocabulary: ['wellbeing — how healthy and able to cope someone feels', 'routine — actions repeated regularly', 'balance — giving appropriate time to different needs'],
    explanation: 'Sleep, movement, food, hygiene, relaxation and connection all support wellbeing. No single habit solves everything, and people may need different support. A trusted adult or health professional should help with a continuing worry about physical or mental health.',
    more: ['You can protect your health. Wash your hands with soap, and brush your teeth twice a day. In strong sun, use shade, a hat and sun cream. Vaccines teach your body to fight some diseases. If you feel ill, or a change in your body worries you, tell an adult early.', 'Cigarettes contain nicotine, and so do most vapes. Nicotine is addictive. This means that the body soon wants more, so it is hard to stop. Smoking also harms the lungs and the heart. In the UK, it is against the law to sell vapes or cigarettes to children.', 'Medicines help when they are used in the right way, with an adult. Alcohol and other drugs can harm the body and the brain. If someone offers you any of these, you can say no, walk away and tell an adult.'],
    practice: ['Choose two habits that support sleep.', 'Who could help with a health worry that does not go away?'],
    challenge: 'Design a balanced after-school routine and explain each choice.',
  },
  'First aid and keeping safe': {
    vocabulary: ['first aid — the help you give to a hurt person before a doctor or an ambulance comes', 'emergency — a serious problem that needs help straight away', 'airway — the path that air takes to the lungs', 'recovery position — lying on one side with the head tilted back, so that the airway stays open'],
    explanation: 'Keep yourself safe first. Look for danger before you help anyone. Then get an adult. In an emergency, call 999. Say where you are and what has happened, then do what the call handler tells you. You can call 999 from a locked mobile phone, and the call is free.',
    more: ['Cool a burn under cool running water for 20 minutes. Do not use ice or cream. For a bad cut, press firmly with a clean cloth. For a nosebleed, lean forward and pinch the soft part of the nose for at least 10 minutes.', 'If someone is choking, ask them to cough. If they cannot cough or speak, shout for an adult and call 999. If someone will not wake up but is breathing normally, roll them into the recovery position and call 999. If they are not breathing normally, call 999 at once.', 'Water can be dangerous even when it looks calm. Cold water can make you gasp and stop you from swimming well. Swim with an adult, where there is a lifeguard. At a beach, stay between the red and yellow flags.', 'If you fall into water, float on your back until you can breathe calmly. Then call for help. If someone else is in trouble, do not go in after them. Call 999, tell them to float and throw something that floats.', 'Stay away from railway lines, building sites and frozen ponds. If there is a fire, get out, stay out and call 999.'],
    practice: ['What two things should you say first when someone answers a 999 call?', 'A friend touches a hot pan. What should you do, and for how long?'],
    challenge: 'Plan a safe day at the beach. What would you check before anyone goes into the water?',
  },
  'Media and influence': {
    vocabulary: ['influence — an effect on thoughts or choices', 'advertising — messages designed to persuade people to buy', 'edited — changed from the original'],
    explanation: 'Images, videos and recommendations can be edited or selected to persuade. Popularity does not make a claim true. Check the source, look for evidence and notice how a message is trying to make you feel before acting on it.',
    practice: ['Give two signs that a post may be trying to sell something.', 'What should you check before sharing a claim?'],
    challenge: 'Explain how repeated edited images might affect someone’s self-image.',
  },
  'Changing relationships': {
    vocabulary: ['change — becoming different over time', 'communication — sharing and receiving meaning', 'support network — people and services that can help'],
    explanation: 'Friendships can change as people grow, and that can bring mixed emotions. Honest, respectful communication can help, but nobody must remain in a relationship that feels harmful. Support is available from trusted adults and appropriate services.',
    practice: ['Write one respectful way to discuss a changing friendship.', 'Name two people who could be part of a support network.'],
    challenge: 'Explain how someone can be kind while still setting a firm boundary.',
  },
  'Community and democracy': {
    vocabulary: ['democracy — people taking part in decisions, often by voting', 'right — a protection or freedom people should have', 'responsibility — something a person is expected to do'],
    explanation: 'Communities use shared rules and democratic processes to make decisions. Rights protect people, while responsibilities help everyone exercise those rights safely. Voting is important, but listening, checking evidence and protecting minorities also matter.',
    practice: ['Give one right and a related responsibility.', 'Why should a group listen to people who did not win a vote?'],
    challenge: 'Design a fair process for deciding a class activity.',
  },
  'Preparing for transition': {
    vocabulary: ['transition — a move from one stage or setting to another', 'uncertainty — not knowing exactly what will happen', 'preparation — actions taken in advance'],
    explanation: 'Change can feel exciting and worrying at the same time. Preparation helps: gather accurate information, practise routines, plan who to ask and break large worries into smaller steps. Ask a trusted adult for support rather than carrying a serious worry alone.',
    more: ['If you will travel on your own, practise the route with an adult. Cross at a safe place, look and listen, and keep your phone and headphones away. Stay clear of railway lines, building sites and deep water.'],
    practice: ['List two facts that would make a new school feel more predictable.', 'Write one question you could ask a trusted adult.'],
    challenge: 'Create a before, during and after plan for managing a major change.',
  },
};

const PSHE_MODELS: Record<string, string> = {
  'Friendship and respect': 'Sam says, “Please do not share that photo.” A respectful friend stops, deletes any copy and checks what Sam is comfortable with.',
  'Understanding emotions': 'Mia notices a tight chest before a presentation. She names the feeling as worry, takes five slow breaths and asks a trusted adult for support.',
  'Staying safe online': 'A new account asks Jay where he lives. Jay does not reply. He shows the message to his mum, and together they block and report the account.',
  'Families and relationships': 'Two classmates describe different family homes. They listen without judging and focus on the care and support each family provides.',
  'Growing up and body safety': 'Ava has a tummy ache at school and sees a little blood in her pants. She tells her teacher, who gives her a pad and calls home. Ava knows that this is a period, and that she is healthy.',
  'Conflict and repair': 'Instead of saying “You always ruin everything,” Alex says, “I felt left out when the game started without me. Can we agree what to do next time?”',
  'Money choices': 'With £10, Priya sets aside £4 for a future goal, budgets £4 for a need and keeps £2 for an optional choice.',
  'Identity and belonging': 'When a classmate is excluded, Rowan checks they are safe, invites them to join and reports repeated unfair treatment to a trusted adult.',
  'Health and wellbeing': 'Lee has been tired for several days, so he restores a bedtime routine and tells a trusted adult rather than relying on an influencer’s health claim.',
  'First aid and keeping safe': 'Ben sees a girl fall into a canal. He does not jump in. He shouts, “Float on your back!” Then he calls 999, says where he is, and throws her a life ring.',
  'Media and influence': 'An advert says “everyone has this”. Noor identifies the pressure, checks whether it is sponsored and compares reliable information before deciding.',
  'Changing relationships': 'A friend wants more space. Casey listens, respects the boundary and talks to a trusted adult about the difficult feelings it brings.',
  'Community and democracy': 'A class hears each proposal, agrees fair criteria, votes once each and still considers how the final choice affects the smaller group.',
  'Preparing for transition': 'Ari lists what is known, writes two questions for school staff and practises the new morning route with a trusted adult.',
};

/** The checked wording for a lesson. It is the same for every child, so it can be recorded. */
export const getReviewedLesson = async (subject: string, topic: string, age: number): Promise<string | null> => {
  const unit = getCurriculumUnit(subject, topic, age);
  if (!unit) return null;
  if (subject !== 'PSHE') {
    const lesson = await getFixedLesson(subject, unit.title, age);
    return lesson && lessonText(unit.objective, lesson);
  }
  const content = PSHE_EXPLANATIONS[topic];
  return content ? lessonText(unit.objective, {
    words: content.vocabulary, teach: [content.explanation, ...(content.more ?? [])], example: [PSHE_MODELS[topic]], practice: content.practice, check: content.challenge,
  }) : null;
};
