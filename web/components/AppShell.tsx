"use client";

import { useEffect, useState } from "react";
import FreeHub from "@/components/FreeHub";
import { Plan, Questions, Welcome } from "@/components/Intro";
import LearnHome from "@/components/LearnHome";
import LessonView from "@/components/LessonView";
import DrillView from "@/components/DrillView";
import ProfileScreen from "@/components/ProfileScreen";
import ProgressView from "@/components/ProgressView";
import SituationView from "@/components/SituationView";
import { HISTORY_MAX, loadHistory, saveHistory, type HistoryItem } from "@/lib/history";
import { clearAll, EMPTY, loadProfile, saveProfile, type Profile } from "@/lib/profile";
import type { LessonId } from "@/lib/skills";

type View =
  | { name: "welcome" } | { name: "q"; step: number; edit: boolean } | { name: "plan" }
  | { name: "home" } | { name: "sit"; id: string } | { name: "lesson"; id: LessonId }
  | { name: "free" } | { name: "progress" } | { name: "drill"; words: string[] } | { name: "profile" };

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
      const next = [h, ...prev].slice(0, HISTORY_MAX);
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
  const onProfile = view.name === "profile" || (view.name === "q" && view.edit);
  const tab = onProfile ? "" : view.name === "free" ? "free" : view.name === "progress" || view.name === "drill" ? "progress" : "learn";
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
            <button aria-current={tab === "free" ? "page" : undefined} onClick={() => go({ name: "free" })}>Practice</button>
            <button aria-current={tab === "progress" ? "page" : undefined} onClick={() => go({ name: "progress" })}>Progress</button>
          </nav>
          <button className="avatar" aria-label="Profile and settings" aria-current={onProfile ? "page" : undefined} onClick={() => go({ name: "profile" })}>{p.name ? p.name.charAt(0).toUpperCase() : "Me"}</button>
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
            onProgress={() => go({ name: "progress" })} />
        )}
        {view.name === "sit" && <SituationView id={view.id} p={p} history={history} onBack={() => go({ name: "home" })} onLesson={(id) => go({ name: "lesson", id })} onHistory={addHistory} />}
        {view.name === "lesson" && <LessonView id={view.id} p={p} onBack={() => go({ name: "home" })} onSituation={(id) => go({ name: "sit", id })} onHistory={addHistory} />}
        {view.name === "free" && <FreeHub p={p} onHistory={addHistory} />}
        {view.name === "progress" && <ProgressView p={p} history={history} onLesson={(id) => go({ name: "lesson", id })} onDrill={(words) => go({ name: "drill", words })} onLearn={() => go({ name: "home" })} />}
        {view.name === "drill" && <DrillView p={p} words={view.words} onBack={() => go({ name: "progress" })} onHistory={addHistory} />}
        {view.name === "profile" && <ProfileScreen p={p} history={history} onChange={update} onEdit={(step) => go({ name: "q", step, edit: true })} onReset={reset} />}
      </main>
    </div>
  );
}
