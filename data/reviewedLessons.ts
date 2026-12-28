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
    more: ['Worry, sadness and anger are normal. Everyone feels them at times, and they do not mean that you are ill. Many people feel lonely sometimes too. There is no shame in saying so.', 'When someone dies, or when something big changes, people may feel sad, angry or confused. This is called grief. Everyone grieves in their own way, and it takes time. If a feeling is very strong or does not go away, tell a trusted adult. If they do not help, tell another one. Getting help early makes a difference.'],
    practice: ['Name a body clue that might show someone is worried.', 'Choose one safe strategy for managing anger.'],
    challenge: 'Create a three-step plan for a moment when a feeling becomes overwhelming.',
  },
  'Staying safe online': {
    vocabulary: ['personal information — details that identify you', 'privacy — control over who can access information', 'report — tell a trusted person or service about a concern'],
    explanation: 'Keep passwords and identifying details private. People online may not be who they claim to be, so never arrange to meet an online contact without a trusted adult. If something feels wrong, stop, do not reply, and tell a trusted adult straight away. They can help you to block and report the person. You will not be in trouble for asking for help. If the first adult does not help, tell another one.',
    more: ['Some apps and games can show other people where you are. This is called location sharing. Keep it turned off unless an adult who looks after you agrees to it. A photo can also give away your school, your street or a place you often visit.', 'Be careful if someone online offers you gifts, money or game coins. They may ask for a secret, a picture or a favour in return. This is a warning sign. Say no and tell a trusted adult, even if you have already taken the gift. You do not owe them anything.', 'If a message is unkind or frightening, show it to a trusted adult before you delete it. The adult can decide what to keep and who to tell.', 'Pictures of private parts are different. Never take, save, screenshot or send one, even as proof. Close it and tell a trusted adult what you saw. If someone asks you for a picture like this, say no and tell an adult. It is not your fault.'],
    practice: ['Why should you keep location sharing turned off?', 'A worrying message arrives. What should you do first, and who could help you?'],
    challenge: 'Explain why a message from a familiar account might still need checking.',
  },
  'Families and relationships': {
    vocabulary: ['family — people who care for and support one another', 'relationship — a connection between people', 'respect — recognising another person’s dignity and choices'],
    explanation: 'Families can look different, and no single family structure is the only correct one. Healthy relationships involve care, safety, honesty and respect. Nobody should be made to feel ashamed because their family is different from someone else’s.',
    more: ['Some children live with a mum and a dad, and some live with one parent. Some have two mums or two dads. Others live with step-parents, grandparents or foster carers, or are adopted. Some children have two homes. All of these are real families.', 'Some couples marry, and some form a civil partnership. Each is a serious promise that the law recognises. The two people choose it freely and plan to share their lives for good. Other couples live together without doing either. What matters most is that a family is loving and safe. If something at home makes you feel unhappy or unsafe, tell an adult you trust, such as a teacher. If that adult does not help, tell another one.', 'Your body belongs to you. You can say no to a hug or a touch that you do not want. Your private parts are the parts that your underwear covers, and your nipples are private too. Nobody should ask to see, touch or photograph them, and nobody should ask you to look at theirs.', 'Sometimes a child needs care. A parent or carer may help you to wash or put on cream. A doctor or nurse may need to check a part of your body. They should tell you why, and a parent or another adult you trust can stay with you. You can ask questions, and you can ask them to stop. Care like this is never a secret.', 'Some gifts are not safe. A person may give you presents, money or treats, and then ask you for a secret, a touch or a favour. You do not owe anyone anything for a gift. Say no and tell a trusted adult. This is true for people you know as well as for strangers.', 'Never keep a secret that makes you feel worried or unsafe. It is never your fault. Tell a trusted adult. If they do not help, tell another adult, and keep telling until someone does. You can also call Childline free on 0800 1111.'],
    practice: ['Name two features of a caring relationship.', 'How can you show respect when someone’s family is different from yours?'],
    challenge: 'Explain why actions are a better sign of a healthy relationship than appearances.',
  },
  'Growing up and body safety': {
    vocabulary: ['private parts — the parts of your body that your underwear covers, and your nipples', 'vulva — the outside private parts of a girl', 'vagina — the passage inside a girl’s body that leads to the womb', 'penis — the outside private part of a boy, which urine passes through', 'testicles — two small, oval parts behind the penis', 'scrotum — the bag of skin that holds the testicles', 'nipples — the two small, darker parts on the chest', 'puberty — the time when a child’s body changes into an adult’s body', 'period — a few days, about once a month, when a little blood leaves the womb through the vagina'],
    explanation: 'Every part of your body has a proper name. The right names help you to look after your body. They also help you to tell an adult exactly what is wrong if something hurts or worries you.',
    more: ['Girls have a vulva on the outside and a vagina inside. Boys have a penis on the outside, with the testicles behind it in the scrotum. Everyone has nipples and a bottom. All of these parts are private. Bodies come in many shapes, sizes and colours, and that is normal.', 'Puberty often starts between the ages of 8 and 14. People grow taller, sweat more and grow hair in new places. Feelings may be stronger too. Nobody can choose when it starts.', 'Periods often start at about 12. Some girls start at 8 or 9, and others start later. A period lasts for a few days. It is healthy, and it does not mean that you are hurt. Some people have a tummy ache, or feel sad or cross for a few days before it starts.', 'A pad or period pants soak up the blood. Change a pad every few hours and wash your hands. Put a used pad in a bin, not down the toilet. If a period starts at school, tell a teacher or the school nurse. They can help you to get a pad.', 'Your body belongs to you. You decide who may hug you, and you can say, “No, I do not like that.” Nobody should ask to see, touch or photograph your private parts. A parent, carer, doctor or nurse may need to help you to stay clean or well. They should tell you why, and it is never a secret. If anything worries you, tell a trusted adult. If they do not help, tell another one. You can also call Childline free on 0800 1111.'],
    practice: ['Why is it useful to know the proper names for parts of your body?', 'What could someone keep in a small bag to be ready for a period at school?'],
    challenge: 'A friend is worried because their body is changing before everyone else’s. What could you say to help?',
  },
  'Conflict and repair': {
    vocabulary: ['conflict — a serious disagreement', 'compromise — an agreement where each side adjusts', 'repair — actions that rebuild trust'],
    explanation: 'Disagreement is normal. A safe response is to pause, listen, explain your view without insults and look for a fair solution. If someone is being threatened, bullied or repeatedly controlled, it is not an ordinary disagreement and a trusted adult should help.',
    more: ['Bullying means hurting someone on purpose, again and again. It can happen face to face or online, and it can make a person feel sad or afraid for a long time. If you see it, do not join in. Telling an adult is the best way to help. If the bullying does not stop, tell another adult. Hitting someone never puts things right.'],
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
    more: ['A stereotype is the idea that everyone in a group is the same, such as “girls do not like football”. Stereotypes are unfair. They can hurt people and lead to bullying. You can answer calmly: “That is not true of everyone.”'],
    practice: ['Name two things that can be part of someone’s identity.', 'What is one safe way to respond to unfair treatment?'],
    challenge: 'Explain how a group can help everyone feel that they belong.',
  },
  'Health and wellbeing': {
    vocabulary: ['wellbeing — how healthy and able to cope someone feels', 'routine — actions repeated regularly', 'balance — giving appropriate time to different needs'],
    explanation: 'Sleep, movement, food, hygiene, relaxation and connection all support wellbeing. No single habit solves everything, and people may need different support. A trusted adult or health professional should help with a continuing worry about physical or mental health.',
    more: ['Most children aged 6 to 12 need between 9 and 12 hours of sleep each night. Too little sleep can affect your mood, your weight and how well you learn. Go to bed at the same time each night, wind down without a screen, and keep phones and tablets out of the bedroom.', 'Food gives you energy, which is measured in calories. Your body needs a mix of foods, and no single food is bad. But eating a lot of sugary or fatty food and moving very little can lead to tooth decay, obesity and heart problems over time.', 'Aim to be active for an average of at least 60 minutes a day across the week. It should make your heart beat faster and make you feel warmer. Walking quickly to school, cycling, playing and dancing all count. Break up long times of sitting still.', 'Brush your teeth twice a day for about 2 minutes with a fluoride toothpaste. Always brush just before bed. Spit out the toothpaste, but do not rinse with water, because the fluoride goes on protecting your teeth. Clean between your teeth, have fewer sugary snacks and drinks, and see a dentist for regular check-ups.', 'Germs, such as bacteria and viruses, spread through coughs, sneezes and dirty hands. Wash your hands with soap. Vaccines teach your body to fight some diseases. In strong sun, use shade, a hat and sun cream, because sunburn can lead to skin cancer later in life. If you feel ill, lose weight without trying or notice a change in your body, tell an adult early.', 'Cigarettes contain nicotine, and so do most vapes. Nicotine pouches contain it too. These are small bags that some adults put under their lip. Nicotine is addictive. This means that the body soon wants more, so it is hard to stop. Sweet flavours do not make a vape or a pouch safe. Smoking also harms the lungs and the heart. In the UK, it is against the law to sell cigarettes, vapes or nicotine pouches to anyone under 18.', 'Medicines help when they are used in the right way, with an adult. Alcohol and other drugs can harm the body and the brain. If someone offers you any of these, you can say no, walk away and tell an adult.'],
    practice: ['Choose two habits that help you to get enough sleep.', 'Who could help with a health worry that does not go away?'],
    challenge: 'Design a balanced after-school routine and explain each choice.',
  },
  'First aid and keeping safe': {
    vocabulary: ['first aid — the help you give to a hurt person before a doctor or an ambulance comes', 'emergency — a serious problem that needs help straight away', 'airway — the path that air takes to the lungs', 'recovery position — lying on one side with the head tilted back, so that the airway stays open'],
    explanation: 'Keep yourself safe first. Look for danger before you help anyone. Then get an adult. In an emergency, call 999. Say where you are and what has happened, then do what the call handler tells you. You can call 999 from a locked mobile phone, and the call is free. Never film an accident instead of getting help.',
    more: ['Bleeding is serious if there is a lot of blood, if it spurts out or if it will not stop. It is also serious if the cut is very large or deep. Call 999 straight away, or ask someone else to call while you help. Press firmly on the cut with a clean cloth. If blood comes through, put another cloth on top and keep pressing. If something is stuck in the cut, leave it there and press on each side of it.', 'For a nosebleed, sit down and lean forward. Pinch your nose just above the nostrils for 10 to 15 minutes, and breathe through your mouth. Always tell an adult. You need to go to hospital if it lasts longer than 15 minutes, if there is a lot of blood, or if it began after a bang on the head.', 'Tell an adult about every bang on the head, even a small one. Call 999 if the person will not wake up, cannot stay awake or has a fit. Also call 999 if they cannot see, hear, speak or walk properly, if clear fluid comes from their nose or ears, if their ears bleed, if they start to behave differently, or if they fell from higher than 1 metre. If they are sick or dizzy, an adult should call 111 straight away.', 'Cool a burn under cool running water for 20 minutes. Do not use ice or cream, and do not pull off anything that is stuck to it. An adult can then lay cling film over it.', 'If someone is choking, ask them to cough. If they cannot cough or speak, shout for an adult and call 999.', 'If someone will not wake up, shout for an adult and call 999. Look, listen and feel for normal breathing for up to 10 seconds. Tell the call handler what you find, and follow their instructions. If the person is breathing normally, the call handler may ask you to roll them into the recovery position. Keep checking their breathing until help arrives. If it stops or does not seem normal, tell the call handler at once.', 'A bad fall or a road accident can hurt the neck or back. Do not move the person, and ask them to keep still. Move them only if they are in danger where they are, or if the call handler tells you to. Tell the call handler how they were hurt.', 'Remember the Water Safety Code: stop and think, stay together, float, and call 999. Water can be dangerous even when it looks calm. Cold water can make you gasp and stop you from swimming well. Swim with an adult, where there is a lifeguard. At a beach, stay between the red and yellow flags.', 'If you fall into water, float on your back until you can breathe calmly. Then call for help. If someone else is in trouble, do not go in after them. Call 999, tell them to float and throw something that floats.', 'Stay away from railway lines, building sites and frozen ponds. At a level crossing, stop, look and listen. Wait behind the line if the lights flash, an alarm sounds or the barriers are down. If there is a fire, get out, stay out and call 999.'],
    practice: ['What two things should you say first when someone answers a 999 call?', 'A friend falls off a climbing frame and bangs their head. What signs mean that you should call 999?'],
    challenge: 'Plan a safe day at the beach. What would you check before anyone goes into the water?',
  },
  'Media and influence': {
    vocabulary: ['influence — an effect on thoughts or choices', 'advertising — messages designed to persuade people to buy', 'edited — changed from the original'],
    explanation: 'Images, videos and recommendations can be edited or selected to persuade. Popularity does not make a claim true. Check the source, look for evidence and notice how a message is trying to make you feel before acting on it.',
    more: ['The internet can help you to learn, make things and keep in touch. It can also leave you tired, worried or left out. Notice how you feel after you have been online. Set a time to stop, and leave plenty of time for sleep, play and the people around you.', 'Chatting online can support a friendship, but it cannot take the place of time together. Many games and apps are made to keep you playing, and this can become addictive. If it is hard to stop, talk to an adult.', 'Social media sites have a minimum age, and no primary-school child is old enough. Many games have age limits too. Gambling sites are only for adults. These limits protect you from people and content that could harm you.', 'Apps often choose what to show you by looking at what you watched before, so you may see only one side of a story. Be as kind online as you are face to face. Once you send a picture or a message, you may never be able to take it all back. You also have rights over your personal information, so ask an adult before you let an app collect it.'],
    practice: ['Give one good thing about being online and one sign that it is time to stop.', 'What should you check before sharing a claim?'],
    challenge: 'Explain how repeated edited images might affect someone’s self-image.',
  },
  'Changing relationships': {
    vocabulary: ['change — becoming different over time', 'communication — sharing and receiving meaning', 'support network — people and services that can help'],
    explanation: 'Friendships can change as people grow, and that can bring mixed emotions. Honest, respectful communication can help, but nobody must remain in a relationship that feels harmful. Support is available from trusted adults and appropriate services.',
    more: ['Being assertive means saying what you need, calmly and clearly. Being controlling means making someone else do what you want. You can be kind to other people without forgetting what you need yourself.'],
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
