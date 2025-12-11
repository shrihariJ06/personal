import React, { useState } from "react";
import "./App.css";
import { HomePage } from "./pages/HomePage";
import { WeightPage } from "./pages/WeightPage";
import { StudyPage } from "./pages/StudyPage";
import { GoalsPage } from "./pages/GoalsPage";
import { ChantPage } from "./pages/ChantPage";

// You’ll create ChantPage similarly
// import { ChantPage } from "./pages/ChantPage";
import {
  TempleIcon,
  WeightIcon,
  ChantIcon,
  GoalsIcon,
  StudyIcon,
} from "./components/Icons";

const APP_TITLE = "My Transformation Temple";

export function App() {
  const [view, setView] = useState("home"); // home | weight | chant | goals | study

  return (
    <div className="app-root">
      <div className="app-gradient-bg" />
      <header className="app-header">
        <div className="app-header-left">
          <div className="app-logo">
            <TempleIcon />
          </div>
          <div>
            <h1 className="app-title">{APP_TITLE}</h1>
            <p className="app-subtitle">Weight • Mantra • Study • Goals</p>
          </div>
        </div>
        <nav className="app-nav">
          <NavButton
            active={view === "home"}
            onClick={() => setView("home")}
          >
            Home
          </NavButton>
          <NavButton
            active={view === "weight"}
            onClick={() => setView("weight")}
          >
            <WeightIcon /> Weight
          </NavButton>
          <NavButton
            active={view === "chant"}
            onClick={() => setView("chant")}
          >
            <ChantIcon /> Chanting
          </NavButton>
          <NavButton
            active={view === "study"}
            onClick={() => setView("study")}
          >
            <StudyIcon /> Study
          </NavButton>
          <NavButton
            active={view === "goals"}
            onClick={() => setView("goals")}
          >
            <GoalsIcon /> Goals
          </NavButton>
        </nav>
      </header>

      <main className="app-main">
        {view === "home" && <HomePage onNavigate={setView} />}
        {view === "weight" && <WeightPage onNavigate={setView} />}
        {view === "study" && <StudyPage />}
        {view === "goals" && <GoalsPage />}
        {view === "chant" && <ChantPage onNavigate={setView} />}
      </main>


      <footer className="app-footer">
        <span>Built for your 72 kg goal, japa, study and beyond.</span>
        <span>Data is stored only in this browser (localStorage).</span>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, children }) {
  return (
    <button
      className={`nav-button ${active ? "nav-button-active" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default App;
