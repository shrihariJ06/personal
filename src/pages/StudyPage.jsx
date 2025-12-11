import React, { useMemo, useState } from "react";
import {
  LineChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  addDays,
  daysBetween,
  formatDateToInputValue,
  parseDateString,
  prettifyDate,
} from "../utils/dateUtils";
import { StudyIcon, ArrowRightIcon } from "../components/Icons";

const STUDY_KEY = "tt_study_entries_v1";

export function StudyPage() {
  const [entries, setEntries] = useLocalStorage(STUDY_KEY, []);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => (a.date > b.date ? 1 : -1)),
    [entries]
  );

  const stats = useStudyStats(sortedEntries);
  const chartData = useStudyChartData(sortedEntries);

  const handleAdd = (entry) => {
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
    if (window.confirm("Clear all study entries?")) {
      setEntries([]);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div className="page-header-left">
          <div className="icon-badge">
            <StudyIcon />
          </div>
          <div>
            <h2 className="page-title">Study Tracker</h2>
            <p className="text-muted">
              Log daily study hours and see total progress over time.
            </p>
          </div>
        </div>
      </div>

      <div className="two-column">
        <div className="col">
          <div className="card">
            <StudyStatsSummary stats={stats} />
            <div className="chart-container">
              <StudyChart data={chartData} />
            </div>
          </div>

          <div className="card">
            <StudyEntryForm onAdd={handleAdd} />
          </div>
        </div>

        <div className="col">
          <div className="card">
            <StudyHistoryTable
              sortedEntries={sortedEntries}
              onDelete={handleDelete}
            />
          </div>
          <div className="card danger-card">
            <h4>Reset study data</h4>
            <p>
              Clears all study entries stored in your browser. Use only if you
              want to start tracking from zero again.
            </p>
            <button className="danger-button" onClick={handleReset}>
              Reset study data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- stats ---- */

function useStudyStats(entries) {
  if (entries.length === 0) {
    return {
      totalHours: 0,
      totalDays: 0,
      averagePerDay: 0,
      firstDate: null,
      lastDate: null,
    };
  }
  let totalHours = 0;
  entries.forEach((e) => (totalHours += e.hours));
  const totalDays = entries.length;
  const averagePerDay = totalHours / totalDays;
  const firstDate = entries[0].date;
  const lastDate = entries[entries.length - 1].date;
  return {
    totalHours,
    totalDays,
    averagePerDay,
    firstDate,
    lastDate,
  };
}

function useStudyChartData(entries) {
  if (entries.length === 0) return [];

  const byDate = {};
  entries.forEach((e) => (byDate[e.date] = e.hours));

  const start = parseDateString(entries[0].date);
  const end = parseDateString(entries[entries.length - 1].date);
  const days = Math.max(daysBetween(start, end), 0);

  const data = [];
  for (let i = 0; i <= days; i++) {
    const curr = addDays(start, i);
    const dateStr = formatDateToInputValue(curr);
    const hours = byDate[dateStr] ?? 0;
    data.push({
      label: prettifyDate(dateStr),
      hours,
    });
  }
  return data;
}

function StudyStatsSummary({ stats }) {
  const {
    totalHours,
    totalDays,
    averagePerDay,
    firstDate,
    lastDate,
  } = stats;

  return (
    <div className="chant-summary">
      <div className="chant-summary-top">
        <div>
          <p className="small text-muted">Your study numbers</p>
          <p className="small">
            Use this like a boss fight XP bar: every hour you read or practice
            adds here.
          </p>
        </div>
        <div className="chant-summary-boxes">
          <div className="chant-box pink">
            <span className="tiny-label">Total hours</span>
            <span className="big-number">
              {totalHours.toFixed(1)}
            </span>
          </div>
          <div className="chant-box blue">
            <span className="tiny-label">Study days</span>
            <span className="big-number">{totalDays}</span>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="small-card">
          <p className="tiny-label">Average per day (logged)</p>
          <p className="stats-value green">
            {averagePerDay.toFixed(1)} h
          </p>
        </div>
        <div className="small-card">
          <p className="tiny-label">First study day</p>
          <p className="small text-muted">
            {firstDate ? prettifyDate(firstDate) : "—"}
          </p>
        </div>
        <div className="small-card">
          <p className="tiny-label">Latest entry</p>
          <p className="small text-muted">
            {lastDate ? prettifyDate(lastDate) : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---- chart ---- */

function StudyChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        Log at least one study session to see the graph.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{ top: 10, right: 16, bottom: 10, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "#cbd5f5", fontSize: 11 }}
        />
        <YAxis
          tick={{ fill: "#cbd5f5", fontSize: 11 }}
          domain={[0, "auto"]}
        />
        <Tooltip
          contentStyle={{
            background: "#020617",
            border: "1px solid #64748b",
            borderRadius: 12,
            fontSize: 12,
          }}
          labelFormatter={(l) => `Date: ${l}`}
          formatter={(v) => [`${v} hours`, "Study that day"]}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Area
          type="monotone"
          dataKey="hours"
          stroke="#22c55e"
          fill="#22c55e33"
          strokeWidth={2}
          dot={{ r: 3 }}
          name="Hours"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ---- form ---- */

function StudyEntryForm({ onAdd }) {
  const today = formatDateToInputValue(new Date());
  const [date, setDate] = useState(today);
  const [hours, setHours] = useState("");
  const [note, setNote] = useState("");

  const quick = [1, 2, 3, 4, 6];

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseFloat(hours);
    if (!num || num <= 0) {
      alert("Enter valid hours (e.g. 1.5).");
      return;
    }
    onAdd({
      date,
      hours: Number(num.toFixed(2)),
      note: note.trim() || null,
    });
    setHours("");
    setNote("");
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-header-row">
        <div>
          <h3>Log study session</h3>
          <p className="small text-muted">
            Count any focused learning: reading, coding, problem practice, etc.
          </p>
        </div>
        <button
          type="button"
          className="small-button"
          onClick={() => setDate(today)}
        >
          Use today ({today})
        </button>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label>Hours</label>
          <input
            type="number"
            min="0"
            step="0.25"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="e.g. 2.5"
          />
          <div className="quick-buttons">
            {quick.map((v) => (
              <button
                key={v}
                type="button"
                className="quick-button"
                onClick={() => setHours(String(v))}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="form-group">
        <label>Note (optional)</label>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Example: Solved 30 problems, revised 2 chapters."
        />
      </div>

      <div className="form-footer-row">
        <button type="submit" className="primary-button">
          Save study entry
          <ArrowRightIcon />
        </button>
        <p className="small text-muted">
          Aim for consistent hours every day instead of random marathons.
        </p>
      </div>
    </form>
  );
}

/* ---- history ---- */

function StudyHistoryTable({ sortedEntries, onDelete }) {
  if (sortedEntries.length === 0) {
    return (
      <div>
        <h4>Study log will appear here</h4>
        <p className="small text-muted">
          Once you log some sessions, they will be listed with hours & notes.
        </p>
      </div>
    );
  }

  return (
    <div className="history">
      <div className="history-header">
        <h4>Study log ({sortedEntries.length} entries)</h4>
      </div>
      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Hours</th>
              <th>Note</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {sortedEntries
              .slice()
              .reverse()
              .map((e) => (
                <tr key={e.date}>
                  <td>{prettifyDate(e.date)}</td>
                  <td className="right">{e.hours.toFixed(2)}</td>
                  <td className="note-cell">
                    {e.note || <span className="text-muted">—</span>}
                  </td>
                  <td className="right">
                    <button
                      className="small-danger-button"
                      onClick={() => onDelete(e.date)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="small text-muted">
        Use this to hit big goals like &quot;300 hours before exam&quot;.
      </p>
    </div>
  );
}
