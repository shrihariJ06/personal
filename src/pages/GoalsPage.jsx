import React, { useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { GoalsIcon, ArrowRightIcon } from "../components/Icons";
import {
  formatDateToInputValue,
  prettifyDate,
} from "../utils/dateUtils";

const GOALS_KEY = "tt_goals_v1";

const AREAS = ["Weight", "Chanting", "Study", "Career", "Finance", "Other"];
const STATUS_OPTIONS = ["Planned", "In progress", "Done"];

export function GoalsPage() {
  const [goals, setGoals] = useLocalStorage(GOALS_KEY, []);
  const [filter, setFilter] = useState("All");

  const sortedGoals = useMemo(
    () =>
      [...goals].sort((a, b) =>
        (a.targetDate || "") > (b.targetDate || "") ? 1 : -1
      ),
    [goals]
  );

  const filteredGoals =
    filter === "All"
      ? sortedGoals
      : sortedGoals.filter((g) => g.area === filter);

  const handleAdd = (goal) => {
    setGoals((prev) => [...prev, goal]);
  };

  const handleToggleStatus = (id) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              status:
                g.status === "Done"
                  ? "In progress"
                  : g.status === "In progress"
                  ? "Planned"
                  : "Done",
            }
          : g
      )
    );
  };

  const handleDelete = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleReset = () => {
    if (window.confirm("Clear all goals?")) {
      setGoals([]);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div className="page-header-left">
          <div className="icon-badge">
            <GoalsIcon />
          </div>
          <div>
            <h2 className="page-title">Goals Board</h2>
            <p className="text-muted">
              List your future goals (fitness, chanting, study, career) and
              track status.
            </p>
          </div>
        </div>
      </div>

      <div className="two-column">
        <div className="col">
          <div className="card">
            <GoalForm areas={AREAS} onAdd={handleAdd} />
          </div>
        </div>

        <div className="col">
          <div className="card">
            <GoalsFilter
              areas={AREAS}
              filter={filter}
              onChange={setFilter}
            />
            <GoalsList
              goals={filteredGoals}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
            />
          </div>
          <div className="card danger-card">
            <h4>Reset all goals</h4>
            <p>
              Clears all goals from this device. Use only if you want a fresh
              board.
            </p>
            <button className="danger-button" onClick={handleReset}>
              Reset goals
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoalForm({ areas, onAdd }) {
  const today = formatDateToInputValue(new Date());
  const [title, setTitle] = useState("");
  const [area, setArea] = useState("Weight");
  const [targetDate, setTargetDate] = useState("");
  const [status, setStatus] = useState("Planned");
  const [note, setNote] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("Please enter a goal title.");
      return;
    }
    const goal = {
      id: Date.now().toString(),
      title: title.trim(),
      area,
      targetDate: targetDate || null,
      status,
      note: note.trim() || null,
      createdAt: today,
    };
    onAdd(goal);
    setTitle("");
    setNote("");
    setTargetDate("");
    setStatus("Planned");
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-header-row">
        <div>
          <h3>Add new goal</h3>
          <p className="small text-muted">
            Example: &quot;Reach 72 kg&quot;, &quot;Study 300 hours for exam&quot;,
            &quot;108 japa daily&quot;.
          </p>
        </div>
      </div>

      <div className="form-group">
        <label>Goal title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Example: Reach 72 kg, Complete XYZ course"
        />
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Area</label>
          <select value={area} onChange={(e) => setArea(e.target.value)}>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Target date (optional)</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Note (optional)</label>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Example: How you will achieve this goal."
        />
      </div>

      <div className="form-footer-row">
        <button type="submit" className="primary-button">
          Save goal
          <ArrowRightIcon />
        </button>
        <p className="small text-muted">
          Add goals for body, mind, study, money – everything you want to
          upgrade.
        </p>
      </div>
    </form>
  );
}

function GoalsFilter({ areas, filter, onChange }) {
  return (
    <div className="form-header-row" style={{ marginBottom: 8 }}>
      <h3>Goals list</h3>
      <select
        className="small-button"
        value={filter}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="All">All areas</option>
        {areas.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>
    </div>
  );
}

function GoalsList({ goals, onToggleStatus, onDelete }) {
  if (goals.length === 0) {
    return (
      <p className="small text-muted">
        No goals yet for this filter. Add some from the left.
      </p>
    );
  }

  return (
    <div className="history-table-wrapper">
      <table className="history-table">
        <thead>
          <tr>
            <th>Goal</th>
            <th>Area</th>
            <th>Target</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {goals.map((g) => (
            <tr key={g.id}>
              <td className="note-cell">
                <strong>{g.title}</strong>
                {g.note && (
                  <span className="tiny text-muted"> — {g.note}</span>
                )}
              </td>
              <td>{g.area}</td>
              <td>{g.targetDate ? prettifyDate(g.targetDate) : "—"}</td>
              <td>
                <button
                  className="small-button"
                  onClick={() => onToggleStatus(g.id)}
                >
                  {g.status}
                </button>
              </td>
              <td className="right">
                <button
                  className="small-danger-button"
                  onClick={() => onDelete(g.id)}
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
