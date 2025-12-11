import React from "react";
import { formatDateToInputValue } from "../utils/dateUtils";
import { MahatripuraVisual } from "../components/MahatripuraVisual";
import { ArrowRightIcon } from "../components/Icons";

export function HomePage({ onNavigate }) {
  const today = formatDateToInputValue(new Date());

  return (
    <div className="page-container">
      <div className="home-grid">
        <section className="card main-card">
          <div className="tag-pill">
            108 Suryanamaskars • Mantra • Study • Discipline
          </div>
          <h2 className="main-heading">
            Track your{" "}
            <span className="highlight-pink">weight loss</span>,{" "}
            <span className="highlight-indigo">chanting</span> and{" "}
            <span className="highlight-indigo">study goals</span> in one place.
          </h2>
          <p className="text-muted">
            Target: <strong>72 kg</strong> by <strong>10 April 2026</strong>.
            Plus your mantra practice and study hours – all in a single
            dashboard.
          </p>

          <div className="home-buttons-row">
            <button
              className="primary-big-button"
              onClick={() => onNavigate("weight")}
            >
              <div className="primary-big-text">
                <span className="badge">Weight Journey</span>
                <span className="big-line">
                  Log today&apos;s weight & view graph
                </span>
              </div>
              <ArrowRightIcon />
            </button>

            <button
              className="secondary-big-button"
              onClick={() => onNavigate("chant")}
            >
              <div className="primary-big-text">
                <span className="badge secondary">
                  Chanting Journey • Om Mahatripura Sundari
                </span>
                <span className="big-line">
                  Track your daily japa and streak.
                </span>
              </div>
              <ArrowRightIcon />
            </button>

            <button
              className="secondary-big-button"
              onClick={() => onNavigate("study")}
            >
              <div className="primary-big-text">
                <span className="badge secondary">Study Tracker</span>
                <span className="big-line">
                  Add daily study hours & see total progress.
                </span>
              </div>
              <ArrowRightIcon />
            </button>

            <button
              className="secondary-big-button"
              onClick={() => onNavigate("goals")}
            >
              <div className="primary-big-text">
                <span className="badge secondary">Goals Board</span>
                <span className="big-line">
                  List all future goals and mark them done.
                </span>
              </div>
              <ArrowRightIcon />
            </button>
          </div>
        </section>

        <section className="card side-card">
          <div className="mini-cards-row">
            <div className="mini-card">
              <div className="mini-card-title-row">
                <span className="mini-title">Today</span>
                <span className="mini-date">{today}</span>
              </div>
              <p className="mini-text">
                One fully disciplined day beats 30 average days.
              </p>
            </div>
            <div className="mini-card">
              <div className="mini-card-title-row">
                <span className="mini-title">Focus</span>
                <span className="mini-date">72 kg • Japa • Study</span>
              </div>
              <p className="mini-text">
                Body, mind, and knowledge – your three main upgrade zones.
              </p>
            </div>
          </div>

          <div className="mahatripura-card">
            <div className="mahatripura-left">
              <h3 className="mahatripura-title">Om Mahatripura Sundari</h3>
              <p className="mahatripura-text">
                Use the chanting tab to record daily japa and see your streak
                grow like a spiritual XP bar.
              </p>
              <ul className="mahatripura-list">
                <li>• Track chants per day</li>
                <li>• See japa graph</li>
                <li>• Keep your streak alive</li>
              </ul>
            </div>
            <div className="mahatripura-right">
              <MahatripuraVisual />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
