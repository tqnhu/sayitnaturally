import { parsePhrase, type Phrase, type Tone } from "./markup.ts";
import type { LessonId } from "./skills.ts";

export type Chunk = { phrases: Phrase[] };
export const chunk = (s: string, t: Tone): Chunk => ({ phrases: [parsePhrase(s, t)] });
export const list = (...p: [string, Tone][]): Chunk => ({ phrases: p.map(([s, t]) => parsePhrase(s, t)) });

/** Lessons written in the same shape: a picture heading, a "why" page and a table. Older lessons keep their own text in LessonView. */
export type Generic = { see: string; whyH: string; whyP: string; head: [string, string]; rows: [string, string][]; tryH: string };
export type Lesson = { title: string; steps: string[]; chunks: Chunk[]; sample: string; uses: { id: string; label: string }[]; generic?: Generic };

// Lesson content is written by hand as fixed content. Examples are General American English and need teacher review.
export const LESSONS: Record<LessonId, Lesson> = {
  link: {
    title: "Linking a final consonant to a vowel",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "turn off",
    chunks: [chunk("Could you [turn]_off the light", "fall"), chunk("I'll [check]_in with the team", "fall"), chunk("Please [pick]_it_up", "fall")],
    uses: [{ id: "disagree", label: "Disagree politely in a meeting" }],
  },
  key: {
    title: "Lift the key word of each phrase",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "I see your point",
    chunks: [chunk("I [see] your {point}", "level"), chunk("We [need] more {time}", "fall"), chunk("Could we [test]_it on {Thurs}day", "rise")],
    uses: [{ id: "disagree", label: "Disagree politely in a meeting" }, { id: "standup", label: "Give your stand-up update" }],
  },
  question: {
    title: "Questions: when to rise and when to fall",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "Is it available online? Where does the data come from?",
    chunks: [chunk("is_it [a]vailable {on}line", "rise"), chunk("[Where] does the {da}ta come from", "fall"), chunk("How [ma]ny [stu]dents took {part}", "fall")],
    uses: [{ id: "lecture", label: "Ask a question in a lecture" }],
  },
  list: {
    title: "Rise, rise, fall: speaking in lists",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "what happened, why it matters, and what we do next",
    chunks: [list(["{Pens}", "rise"], ["{pa}per", "rise"], ["and a {lap}top", "fall"]), list(["what {hap}pened", "rise"], ["why it {mat}ters", "rise"], ["and what we do {next}", "fall"]), list(["{Mon}day", "rise"], ["{Wednes}day", "rise"], ["or {Fri}day", "fall"])],
    uses: [{ id: "open", label: "Open a presentation" }],
  },
  pause: {
    title: "Say each idea in one breath",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "Yesterday I finished the login page, and started the payment tests",
    chunks: [chunk("[Yes]terday I [fin]ished the {log}in page", "level"), chunk("Today I'll [fin]ish the {pay}ment tests", "level"), chunk("I'm [wait]ing_on [ac]cess to the {test} server", "fall")],
    uses: [{ id: "standup", label: "Give your stand-up update" }],
  },
  tap: {
    title: "Tap the T between vowels",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "I'll get a water",
    chunks: [chunk("Could_I [get]_a {lat}te", "rise"), chunk("It's a [bet]ter i{de}a", "fall"), chunk("[Wait]_a {min}ute", "fall")],
    uses: [{ id: "order", label: "Order food and ask for changes" }],
    generic: {
      see: "A T between vowels turns into a quick D-like tap",
      whyH: "American English taps the T when it sits between vowels",
      whyP: "When a T comes between two vowel sounds, and the stress is before it, the tongue taps the ridge behind your top teeth once, very fast. It sounds close to a soft D. Saying a crisp T every time is clear, but it sounds careful and slow. It also works across words, so \u201Cget a\u201D sounds like \u201Cge-da\u201D. A T at the start of a stressed syllable, like in \u201Cattack\u201D, stays a T.",
      head: ["Written", "Sounds like"],
      rows: [["water", "wah-der"], ["better", "be-der"], ["get a", "ge-da"], ["what a", "wha-da"]],
      tryH: "Tap the T, do not stop it",
    },
  },
  weak: {
    title: "Small words are quick and quiet",
    steps: ["See it", "Why", "Try it", "Use it"],
    sample: "Could you help me find the station",
    chunks: [chunk("I'd [like]_a [cup] of {tea}", "fall"), chunk("Could you [tell]_me the {way}_to the [sta]tion", "rise"), chunk("[Thanks] for your {help}", "fall")],
    uses: [{ id: "ask", label: "Ask for help or directions" }, { id: "order", label: "Order food and ask for changes" }],
    generic: {
      see: "Small words shrink so the key words can stand out",
      whyH: "English keeps a beat, and small words give way to it",
      whyP: "Words like to, for, of, and, a and can carry no news, so natural speakers say them short, low and with a lazy vowel. The key words get the beat. This is why English sounds rhythmic, and it is also why a careful, full pronunciation of every small word can make you sound slow and flat.",
      head: ["Written", "Sounds like"],
      rows: [["a cup of tea", "a CUP uh TEA"], ["thanks for your help", "THANKS fer yer HELP"], ["to the station", "tuh thuh STAtion"], ["bread and butter", "BREAD n BUTter"]],
      tryH: "Say the small words quickly and lightly",
    },
  },
};

