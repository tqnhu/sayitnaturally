"use client";

import { useEffect, useState } from "react";
import FreePractice from "@/components/FreePractice";
import { Plan, Questions, Welcome } from "@/components/Intro";
import LearnHome from "@/components/LearnHome";
import LessonView from "@/components/LessonView";
import ProfileScreen from "@/components/ProfileScreen";
import SituationView from "@/components/SituationView";
import TextPractice from "@/components/TextPractice";
import { loadHistory, saveHistory, type HistoryItem } from "@/lib/history";
import { clearAll, EMPTY, loadProfile, saveProfile, type Profile } from "@/lib/profile";
import type { LessonId } from "@/lib/skills";

type View =
  | { name: "welcome" } | { name: "q"; step: number; edit: boolean } | { name: "plan" }
  | { name: "home" } | { name: "sit"; id: string } | { name: "lesson"; id: LessonId } | { name: "text"; sel: number }
  | { name: "free" } | { name: "profile" };

const greetingNow = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export default function AppShell() {
  const [p, setP] = useState<Profile>(EMPTY);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>({ name: "home" });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [greeting, setGreeting] = useState("");

  useEffect(() => {
    const prof = loadProfile();
    setP(prof);
    setHistory(loadHistory());
    setGreeting(greetingNow());
    setView(prof.onboarded ? (location.hash === "#free" ? { name: "free" } : { name: "home" }) : { name: "welcome" });
    setReady(true);
  }, []);

  function update(patch: Partial<Profile>) {
    setP((prev) => {
      const next = { ...prev, ...patch };
      saveProfile(next);
      return next;
    });
  }

  function addHistory(h: HistoryItem) {
    setHistory((prev) => {
      const next = [h, ...prev].slice(0, 40);
      saveHistory(next);
      return next;
    });
  }

  function finishIntro() {
    update({ onboarded: true });
    setView({ name: "plan" });
  }

  function reset() {
    clearAll();
    setP(EMPTY);
    setHistory([]);
    setView({ name: "welcome" });
  }

  const intro = view.name === "welcome" || view.name === "q" && !view.edit || view.name === "plan";
  const tab = view.name === "free" ? "free" : view.name === "profile" || (view.name === "q" && view.edit) ? "profile" : "learn";
  const go = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  if (!ready) return <div className="wrap shell"><div className="screen-body"><p className="small">Loading&hellip;</p></div></div>;

  return (
    <div className="wrap shell">
      {!intro && (
        <header className="bar">
          <span className="brand">SayIt</span>
          <span className="spacer" />
          <nav className="tabbar" aria-label="Main">
            <button aria-current={tab === "learn" ? "page" : undefined} onClick={() => go({ name: "home" })}>Learn</button>
            <button aria-current={tab === "free" ? "page" : undefined} onClick={() => go({ name: "free" })}>Free practice</button>
            <button aria-current={tab === "profile" ? "page" : undefined} onClick={() => go({ name: "profile" })}>Profile</button>
          </nav>
        </header>
      )}

      <main className={intro ? "intro" : ""}>
        {view.name === "welcome" && <Welcome onStart={() => go({ name: "q", step: 1, edit: false })} onSkip={() => { update({ onboarded: true }); go({ name: "home" }); }} />}
        {view.name === "q" && (
          <Questions p={p} step={view.step} edit={view.edit} onChange={update}
            onStep={(n) => go({ name: "q", step: n, edit: view.edit })}
            onFinish={() => (view.edit ? go({ name: "profile" }) : finishIntro())} />
        )}
        {view.name === "plan" && <Plan p={p} onStart={() => go({ name: "home" })} />}
        {view.name === "home" && (
          <LearnHome p={p} history={history} greeting={greeting}
            onSituation={(id) => go({ name: "sit", id })} onLesson={(id) => go({ name: "lesson", id })}
            onText={(sel) => go({ name: "text", sel })} onProfile={() => go({ name: "profile" })} />
        )}
        {view.name === "sit" && <SituationView id={view.id} p={p} history={history} onBack={() => go({ name: "home" })} onLesson={(id) => go({ name: "lesson", id })} onHistory={addHistory} />}
        {view.name === "lesson" && <LessonView id={view.id} p={p} onBack={() => go({ name: "home" })} onSituation={(id) => go({ name: "sit", id })} onHistory={addHistory} />}
        {view.name === "text" && <TextPractice p={p} initial={view.sel} onBack={() => go({ name: "home" })} onHistory={addHistory} />}
        {view.name === "free" && <FreePractice s={p} onHistory={addHistory} />}
        {view.name === "profile" && <ProfileScreen p={p} history={history} onChange={update} onEdit={(step) => go({ name: "q", step, edit: true })} onReset={reset} />}
      </main>
    </div>
  );
}
