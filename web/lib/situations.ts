import { parsePhrase, type Phrase } from "./markup.ts";
import type { LessonId, Skill } from "./skills.ts";
import type { Use } from "./profile.ts";

export type SceneKey = "meeting" | "lecture" | "cafe" | "standup" | "present" | "group" | "intro" | "client" | "smalltalk" | "help";
export type Situation = { id: string; use: Use; title: string; scene: SceneKey; bg: string; skills: Skill[]; meta: string; available: boolean; why?: Partial<Record<Skill, string>>; lessons?: Partial<Record<Skill, LessonId>> };

// Finished situations are marked available; the others are shown so the plan is visible.
export const SITUATIONS: Situation[] = [
  { id: "disagree", use: "Work", title: "Disagree politely in a meeting", scene: "meeting", bg: "--s1", skills: ["Intonation", "Linking", "Stress and rhythm"], meta: "4 phrases · 3 min", available: true },
  { id: "standup", use: "Work", title: "Give your stand-up update", scene: "standup", bg: "--s4", skills: ["Stress and rhythm", "Fluency"], meta: "6 phrases · 4 min", available: true,
    why: { "Stress and rhythm": "Stress the word that carries your news, like \u201Clogin\u201D, \u201Cpayment\u201D and \u201Cpull\u201D.", Fluency: "Say each update in one breath: what you did, what you will do, what is in the way." } },
  { id: "open", use: "Work", title: "Open a presentation", scene: "present", bg: "--s6", skills: ["Intonation", "Stress and rhythm", "Fluency"], meta: "7 phrases · 5 min", available: true,
    why: { Intonation: "In a list, rise on each item and fall on the last: what happened, why it matters, and what we do next.", "Stress and rhythm": "Stress the word that carries your message, like \u201Csales\u201D, \u201Cthree\u201D and \u201Cnext\u201D.", Fluency: "Say each point in one breath, then pause before the next one." },
    lessons: { Intonation: "list" } },
  { id: "delay", use: "Work", title: "Explain a delay to a client", scene: "client", bg: "--s2", skills: ["Intonation", "Linking"], meta: "6 phrases · 4 min", available: true,
    why: { Intonation: "Fall at the end of a firm statement, like \u201Cnot quite ready\u201D; stay level between the parts of a longer plan.", Linking: "Run words together: \u201Cnot_quite\u201D, \u201Cfound_a\u201D, \u201Chave_it\u201D." } },
  { id: "lecture", use: "Study", title: "Ask a question in a lecture", scene: "lecture", bg: "--s5", skills: ["Intonation", "Linking"], meta: "5 phrases · 4 min", available: true,
    why: { Intonation: "Rise at the end of a yes or no question; fall at the end of a question that starts with who, what, where or how.", Linking: "Run words together: \u201Ccould_I\u201D, \u201Cask_a\u201D, \u201Cis_it\u201D." },
    lessons: { Intonation: "question" } },
  { id: "intro", use: "Study", title: "Introduce yourself in class", scene: "intro", bg: "--s2", skills: ["Stress and rhythm", "Fluency"], meta: "5 phrases · 3 min", available: true,
    why: { "Stress and rhythm": "Stress the word that tells people something new: your name, your city, your subject.", Fluency: "Say each fact in one breath, then pause. Short and clear sounds confident." } },
  { id: "group", use: "Study", title: "Agree and disagree in a group", scene: "group", bg: "--s3", skills: ["Intonation", "Linking"], meta: "8 phrases · 5 min", available: true,
    why: { Intonation: "Rise at the end of a question that checks agreement; fall when you are sure.", Linking: "Run words together: \u201Cnot_sure\u201D, \u201Cshare_it\u201D, \u201Cis_that\u201D." },
    lessons: { Intonation: "question" } },
  { id: "order", use: "Everyday life", title: "Order food and ask for changes", scene: "cafe", bg: "--s4", skills: ["Linking", "Sounds"], meta: "6 phrases · 4 min", available: true,
    why: { Linking: "Run words together: \u201Ccould_I\u201D, \u201Cget_a\u201D, \u201Cthanks_a\u201D.", Sounds: "Tap the T in \u201Cget a\u201D and \u201Ca lot\u201D so it sounds like a quick D." } },
  { id: "small", use: "Everyday life", title: "Small talk with a colleague", scene: "smalltalk", bg: "--s3", skills: ["Intonation", "Linking"], meta: "6 phrases · 4 min", available: true,
    why: { Intonation: "Fall on friendly statements and on questions that start with where or how; rise to hand the turn back.", Linking: "Run words together: \u201CHow_about\u201D, \u201Cdid_you\u201D, \u201CLet_me\u201D." },
    lessons: { Intonation: "question" } },
  { id: "ask", use: "Everyday life", title: "Ask for help or directions", scene: "help", bg: "--s6", skills: ["Intonation", "Stress and rhythm"], meta: "5 phrases · 4 min", available: true,
    why: { Intonation: "Rise on a polite request, fall when you say thanks.", "Stress and rhythm": "Stress the words that carry the directions, like \u201Cfind\u201D, \u201Cstraight\u201D and \u201Cleft\u201D. Say the small words quickly." },
    lessons: { "Stress and rhythm": "weak" } },
];

export type Line = { who: "them"; text: string } | { who: "me"; phrases: Phrase[] };

const me = (...p: [string, "fall" | "rise" | "level"][]): Line => ({ who: "me", phrases: p.map(([s, t]) => parsePhrase(s, t)) });

// Stress marks are a teaching aid for General American English, written by hand: to be reviewed by a teacher.
export const DETAIL: Record<string, Line[]> = {
  disagree: [
    { who: "them", text: "I think we should launch on Friday." },
    me(["I [see] your {point}", "level"], ["but I'm {not}_sure we're [rea]dy", "fall"]),
    { who: "them", text: "What would you suggest?" },
    me(["Could we [test]_it on {Thurs}day", "rise"], ["and [launch]_on {Mon}day", "fall"]),
  ],
  standup: [
    { who: "them", text: "Morning. Can you give us your update?" },
    me(["[Yes]terday I [fin]ished the {log}in page", "level"], ["and [star]ted the [pay]ment {tests}", "fall"]),
    { who: "them", text: "Great. And today?" },
    me(["Today I'll [fin]ish the {pay}ment tests", "level"], ["and [re]view a {pull} request", "fall"]),
    { who: "them", text: "Any blockers?" },
    me(["I'm [wait]ing_on [ac]cess to the {test} server", "level"], ["but I can [work]_on the {docs} meanwhile", "fall"]),
    { who: "them", text: "Thanks. That sounds good." },
  ],
  lecture: [
    { who: "them", text: "That's the main result. Any questions?" },
    me(["[Sor]ry, could_I [ask]_a {ques}tion", "rise"]),
    { who: "them", text: "Of course. Go ahead." },
    me(["[Where] does the {da}ta come from", "fall"], ["and is_it [a]vailable {on}line", "rise"]),
    { who: "them", text: "It's from our own survey, and yes, it's on the course page." },
    me(["Could you re[peat] the {sam}ple size", "rise"]),
    { who: "them", text: "Sure. It was two hundred students." },
    me(["[Thank] you, that's {help}ful", "fall"]),
    { who: "them", text: "No problem." },
  ],
  delay: [
    { who: "them", text: "Hi, thanks for calling. Is the report ready?" },
    me(["I'm [sor]ry, it's {not}_quite [rea]dy", "fall"]),
    { who: "them", text: "Oh. What happened?" },
    me(["We [found]_a {prob}lem with the data", "level"], ["and we're [fix]ing_it {now}", "fall"]),
    { who: "them", text: "I see. When can we expect it?" },
    me(["You'll [have]_it by {Wed}nesday", "level"], ["I'll [keep]_you {post}ed", "level"], ["and [thanks] for your {pa}tience", "fall"]),
    { who: "them", text: "Okay, thank you for letting me know." },
  ],
  intro: [
    { who: "them", text: "Let's go around the room. Who would like to start?" },
    me(["{Hel}lo, [ev]eryone", "fall"], ["My name's {Mai}", "fall"]),
    { who: "them", text: "Nice to meet you, Mai. Where are you from?" },
    me(["I'm from Ma{drid}", "level"], ["and I'm [stud]ying bi{ol}ogy", "fall"]),
    { who: "them", text: "Great. Why that subject?" },
    me(["I've_[al]ways [loved] {sci}ence", "fall"]),
    { who: "them", text: "Welcome to the class, Mai." },
  ],
  group: [
    { who: "them", text: "I think we should split the work by chapter." },
    me(["I a{gree}", "level"], ["that [makes] {sense}", "fall"]),
    { who: "them", text: "But some chapters are longer than others." },
    me(["That's a [good] i{de}a", "level"], ["but I'm {not}_sure it's [fair]", "fall"], ["Could we [share]_it e{qual}ly", "rise"]),
    { who: "them", text: "That works for me. Who will start?" },
    me(["I'll [take] the {first} part", "level"], ["is_that [o]kay with {ev}eryone", "rise"], ["or [shall] we {swap}", "rise"]),
    { who: "them", text: "That's fine with me." },
  ],
  order: [
    { who: "them", text: "Hi, what can I get for you?" },
    me(["Could_I [get]_a {lat}te", "rise"], ["with {oat} milk", "fall"]),
    { who: "them", text: "Sure. Anything to eat?" },
    me(["[Yes], I'll [have]_a {muf}fin", "level"], ["but with[out] {nuts}", "fall"]),
    { who: "them", text: "Here or to go?" },
    me(["To {go}, please", "fall"], ["[Thanks]_a {lot}", "fall"]),
  ],
  small: [
    { who: "them", text: "Hey, how was your weekend?" },
    me(["It was {great}, thanks", "fall"], ["How_a[bout] {you}", "rise"]),
    { who: "them", text: "Pretty good. I went hiking on Saturday." },
    me(["Oh {nice}", "fall"], ["[Where] did_you {go}", "fall"]),
    { who: "them", text: "Up in the hills. You should come next time." },
    me(["That [sounds] {fun}", "fall"], ["Let_me [know] the {date}", "fall"]),
    { who: "them", text: "Will do." },
  ],
  ask: [
    { who: "them", text: "Can I help you?" },
    me(["Ex{cuse} me", "rise"], ["Could you [help] me {find} the [sta]tion", "rise"]),
    { who: "them", text: "Sure. Go straight, then turn left at the bank." },
    me(["{Straight} a[head]", "level"], ["then {left}_at the bank", "fall"]),
    { who: "them", text: "Yes. It's about five minutes on foot." },
    me(["[Thanks] so {much}", "fall"]),
  ],
  open: [
    { who: "them", text: "Thanks for joining. Over to you." },
    me(["Good {morn}ing, [ev]eryone", "fall"], ["Today I'll [talk] a[bout] our {sales} re[sults]", "fall"]),
    { who: "them", text: "Great. What will you cover?" },
    me(["I'll [cov]er {three} things", "level"], ["what {hap}pened", "rise"], ["why it {mat}ters", "rise"], ["and what we do {next}", "fall"]),
    { who: "them", text: "Sounds good. Go ahead." },
    me(["Please [ask]_any {ques}tions as we go", "fall"]),
  ],
};

export const SKILL_WHY: Record<Skill, string> = {
  Intonation: "Soften a disagreement or ask a question with the right rise or fall.",
  Linking: "Run words together, like “test it” and “launch on”.",
  "Stress and rhythm": "Stress the word that carries your message, such as “not”.",
  Sounds: "Tap the T in “get a” so it sounds like a quick D.",
  Fluency: "Say each idea in one breath, then pause.",
};

/** The situations for a profile: where the learner uses English, those that practise weak skills first. */
export function rankSituations(use: Use[], weak: Skill[]): Situation[] {
  const pool = SITUATIONS.filter((s) => use.length === 0 || use.includes(s.use));
  return pool
    .map((s, i) => ({ s, i, n: s.skills.filter((k) => weak.includes(k)).length + (s.available ? 10 : 0) }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map((x) => x.s);
}
