import { useState } from 'react';
import { ConceptMap } from './sections/ConceptMap';
import { DecisionSection } from './sections/DecisionSection';
import { DeepDivesSection } from './sections/DeepDivesSection';
import { DiagramsSection } from './sections/DiagramsSection';
import { FalseFriendsSection } from './sections/FalseFriendsSection';
import { SelfCheckSection } from './sections/SelfCheckSection';

const tabs = [
  { id: 'map', label: '🗺️ Concept Map', component: ConceptMap },
  { id: 'dives', label: '🔬 Deep Dives', component: DeepDivesSection },
  { id: 'diagrams', label: '🧠 Mental Models', component: DiagramsSection },
  { id: 'decide', label: '⚖️ Decision Guide', component: DecisionSection },
  { id: 'friends', label: '⚠️ False Friends', component: FalseFriendsSection },
  { id: 'check', label: '✅ Self-Check', component: SelfCheckSection },
] as const;

export function App() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('map');
  const Active = tabs.find((t) => t.id === activeTab)!.component;

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚛️ ⇄ 🅰️ Concept Translator</h1>
        <p className="subtitle">
          Every major React concept mapped to its Angular equivalent — or an honest "no equivalent
          exists". Each entry links to real code in the two Book Tracker apps in this repo.
        </p>
      </header>

      <nav className="tabs" aria-label="Sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab${tab.id === activeTab ? ' tab-active' : ''}`}
            aria-current={tab.id === activeTab}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main>
        <Active />
      </main>

      <footer className="app-footer">
        Built as part of the React vs. Angular Side-by-Side Concepts Lab — run the two Book
        Trackers (<code>:5173</code> React, <code>:4200</code> Angular) against the shared mock API
        (<code>:3001</code>) to see every concept live.
      </footer>
    </div>
  );
}
