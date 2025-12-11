import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Area,
} from "recharts";

import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  formatDateToInputValue,
  prettifyDate,
  parseDateString,
  addDays,
  daysBetween,
} from "../utils/dateUtils";

import {
  ChantIcon,
  WeightIcon,
  ArrowRightIcon,
} from "../components/Icons";

import { MahatripuraVisual } from "../components/MahatripuraVisual";

/**
 * ChantPage
 *
 * - Frontend only (localStorage)
 * - Tracks "Om Mahatripura Sundari" chanting counts per date
 * - Shows totals, streaks, chart and history
 *
 * Storage key used: tt_chant_entries_v1
 */

const STORAGE_KEY = "tt_chant_entries_v1";

export function ChantPage({ onNavigate }) {
  const [entries, setEntries] = useLocalStorage(STORAGE_KEY, []);

  // keep entries sorted ascending by date
  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => (a.date > b.date ? 1 : -1)),
    [entries]
  );

  const stats = useChantStats(sortedEntries);

  const handleAddEntry = (entry) => {
    // if date exists, replace; else append
    setEntries((prev) => {
      const idx = prev.findIndex((e) => e.date === entry.date);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [...prev, entry];
    });
  };

  const handleDelete = (date) => {
    setEntries((prev) => prev.filter((e) => e.date !== date));
  };

  const handleReset = () => {
    if (window.confirm("Clear all chanting entries? This action cannot be undone.")) {
      setEntries([]);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div className="page-header-left">
          <div className="icon-badge">
            <ChantIcon />
          </div>
          <div>
            <h2 className="page-title">Chanting Journey — Om Mahatripura Sundari</h2>
            <p className="text-muted">
              Log daily japa (mantra recitations), track total counts, streaks and progress.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="link-button"
            onClick={() => onNavigate?.("weight")}
            title="Go to Weight tracker"
          >
            <WeightIcon />
            <span style={{ marginLeft: 6 }}>Weight Tracker</span>
          </button>
        </div>
      </div>

      <div className="two-column">
        <div className="col">
          <div className="card">
            <ChantStatsSummary stats={stats} />
            <div className="chart-container" style={{ height: 260 }}>
              <ChantChart data={stats.chartData} />
            </div>
          </div>

          <div className="card">
            <ChantEntryForm onAdd={handleAddEntry} />
          </div>
        </div>

        <div className="col">
          <div className="card mahatripura-detail">
            <div className="mahatripura-detail-left">
              <MahatripuraVisual />
            </div>
            <div className="mahatripura-detail-right">
              <h4>Om Mahatripura Sundari</h4>
              <p className="small text-muted">
                Use this log as your private sadhana record. Consistency matters more than volume.
              </p>
              <ul className="mahatripura-list">
                <li>• Keep a gentle, steady breath while chanting.</li>
                <li>• If possible, pick a time (morning or evening) and stick to it.</li>
                <li>• Log your count shortly after finishing to keep streak accurate.</li>
              </ul>
            </div>
          </div>

          <div className="card">
            <ChantHistoryTable sortedEntries={sortedEntries} onDelete={handleDelete} />
          </div>

          <div className="card danger-card">
            <h4>Reset chanting data</h4>
            <p className="small text-muted">
              This clears all chanting entries stored in your browser. Only use if you want a fresh start.
            </p>
            <button className="danger-button" onClick={handleReset}>
              Reset chanting data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -----------------------------
   Data & stats helpers
   ----------------------------- */

function useChantStats(sortedEntries) {
  // total chants
  let totalChants = 0;
  for (const e of sortedEntries) {
    totalChants += e.count;
  }

  const totalSessions = sortedEntries.length;
  const lastEntry = sortedEntries.length > 0 ? sortedEntries[sortedEntries.length - 1] : null;
  const lastDate = lastEntry ? lastEntry.date : null;
  const lastCount = lastEntry ? lastEntry.count : 0;

  const { longestStreak, currentStreak } = computeStreaks(sortedEntries);

  // chart data: map to { label, count }
  const chartData = sortedEntries.map((e) => ({
    label: prettifyDate(e.date),
    count: e.count,
  }));

  return {
    totalChants,
    totalSessions,
    lastDate,
    lastCount,
    longestStreak,
    currentStreak,
    chartData,
  };
}

/**
 * computeStreaks(entries)
 * - entries expected sorted ascending by date
 * - longestStreak: maximum run of consecutive days with an entry
 * - currentStreak: run of consecutive days up to today (includes today if entry exists)
 */
function computeStreaks(entries) {
  if (!entries || entries.length === 0) {
    return { longestStreak: 0, currentStreak: 0 };
  }

  // compute longest streak
  let longest = 1;
  let running = 1;
  for (let i = 1; i < entries.length; i++) {
    const prevDate = parseDateString(entries[i - 1].date);
    const curDate = parseDateString(entries[i].date);
    const diff = daysBetween(prevDate, curDate);
    if (diff === 1) {
      running += 1;
    } else if (diff > 1) {
      longest = Math.max(longest, running);
      running = 1;
    }
  }
  longest = Math.max(longest, running);

  // current streak: count backwards from today
  const byDate = {};
  for (const e of entries) byDate[e.date] = e;

  let streak = 0;
  let offset = 0;
  while (true) {
    const date = addDays(new Date(), -offset);
    const dStr = formatDateToInputValue(date);
    if (byDate[dStr]) {
      streak += 1;
      offset += 1;
    } else {
      break;
    }
  }

  return { longestStreak: longest, currentStreak: streak };
}

/* -----------------------------
   UI Subcomponents
   ----------------------------- */

function ChantStatsSummary({ stats }) {
  const {
    totalChants,
    totalSessions,
    lastDate,
    lastCount,
    longestStreak,
    currentStreak,
  } = stats;

  return (
    <div className="chant-summary">
      <div className="chant-summary-top">
        <div>
          <p className="small text-muted">Your japa numbers</p>
          <p className="small">Every "Om Mahatripura Sundari" becomes part of your daily dedication.</p>
        </div>

        <div className="chant-summary-boxes">
          <div className="chant-box pink">
            <span className="tiny-label">Total japa</span>
            <span className="big-number">{totalChants.toLocaleString()}</span>
          </div>
          <div className="chant-box blue">
            <span className="tiny-label">Sessions</span>
            <span className="big-number">{totalSessions.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="stats-grid" style={{ marginTop: 10 }}>
        <div className="small-card">
          <p className="tiny-label">Last session</p>
          {lastDate ? (
            <>
              <p className="stats-value">{lastCount.toLocaleString()} chants</p>
              <p className="small text-muted">on {prettifyDate(lastDate)}</p>
            </>
          ) : (
            <p className="small text-muted">No chants logged yet — start small today.</p>
          )}
        </div>

        <div className="small-card">
          <p className="tiny-label">Current streak</p>
          <p className="stats-value green">{currentStreak} day{currentStreak === 1 ? "" : "s"}</p>
          <p className="small text-muted">Consecutive days including today</p>
        </div>

        <div className="small-card">
          <p className="tiny-label">Longest streak</p>
          <p className="stats-value amber">{longestStreak} day{longestStreak === 1 ? "" : "s"}</p>
          <p className="small text-muted">Your best consistency so far</p>
        </div>
      </div>
    </div>
  );
}

/* Chart component */

function ChantChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="chart-empty">Log at least one chanting session to see the graph.</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#cbd5f5", fontSize: 11 }} />
        <YAxis tick={{ fill: "#cbd5f5", fontSize: 11 }} domain={["auto", "auto"]} />
        <Tooltip
          contentStyle={{
            background: "#020617",
            border: "1px solid #64748b",
            borderRadius: 10,
            fontSize: 12,
          }}
          formatter={(v) => [`${v} chants`, "Chants that day"]}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#ec4899"
          fill="#ec489933"
          strokeWidth={2}
          dot={{ r: 3 }}
          name="Chants"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* Entry form */

function ChantEntryForm({ onAdd }) {
  const today = formatDateToInputValue(new Date());
  const [date, setDate] = useState(today);
  const [count, setCount] = useState("");
  const [note, setNote] = useState("");

  const quick = [108, 216, 324, 432, 1000];

  const handleSubmit = (e) => {
    e.preventDefault();
    const n = parseInt(count, 10);
    if (!n || n <= 0) {
      alert("Please enter a valid chant count (e.g. 108).");
      return;
    }
    onAdd({
      date,
      count: n,
      note: note.trim() || null,
    });
    setCount("");
    setNote("");
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-header-row">
        <div>
          <h3>Log mantra session</h3>
          <p className="small text-muted">Mantra: <strong>Om Mahatripura Sundari</strong></p>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="small-button" onClick={() => setDate(today)}>
            Use today ({today})
          </button>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="form-group">
          <label>Count (chants)</label>
          <input
            type="number"
            min="1"
            value={count}
            onChange={(e) => setCount(e.target.value)}
            placeholder="e.g. 108"
          />
          <div className="quick-buttons" style={{ marginTop: 6 }}>
            {quick.map((q) => (
              <button key={q} type="button" className="quick-button" onClick={() => setCount(String(q))}>
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>Note (optional)</label>
        <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Example: Morning 5am, calm mind" />
      </div>

      <div className="form-footer-row">
        <button className="primary-button" type="submit">
          Save chanting entry
          <ArrowRightIcon />
        </button>
        <p className="small text-muted">Even short, focused sessions build your streak over time.</p>
      </div>
    </form>
  );
}

/* History table */

function ChantHistoryTable({ sortedEntries, onDelete }) {
  if (!sortedEntries || sortedEntries.length === 0) {
    return (
      <div>
        <h4>Chant log will appear here</h4>
        <p className="small text-muted">After logging sessions, dates & counts are listed here.</p>
      </div>
    );
  }

  return (
    <div className="history">
      <div className="history-header">
        <h4>Chanting log ({sortedEntries.length} sessions)</h4>
      </div>

      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Chants</th>
              <th>Note</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sortedEntries.slice().reverse().map((e) => (
              <tr key={e.date}>
                <td>{prettifyDate(e.date)}</td>
                <td className="right">{e.count.toLocaleString()}</td>
                <td className="note-cell">{e.note || <span className="text-muted">—</span>}</td>
                <td className="right">
                  <button className="small-danger-button" onClick={() => onDelete(e.date)}>✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="small text-muted">Tip: Use quick buttons for common counts like 108 or 216.</p>
    </div>
  );
}

export default ChantPage;
