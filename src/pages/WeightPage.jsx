import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  addDays,
  daysBetween,
  formatDateToInputValue,
  parseDateString,
  prettifyDate,
} from "../utils/dateUtils";
import { WeightIcon, ChantIcon, ArrowRightIcon } from "../components/Icons";

const TARGET_WEIGHT = 72;
const DEFAULT_START_WEIGHT = 100;
const TARGET_DATE_STR = "2026-04-10";
const DEFAULT_START_DATE_STR = "2025-12-10";
const STORAGE_KEY = "tt_weight_entries_v2";

export function WeightPage({ onNavigate }) {
  const [entries, setEntries] = useLocalStorage(STORAGE_KEY, []);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => (a.date > b.date ? 1 : -1)),
    [entries]
  );

  const baseWeight =
    sortedEntries.length > 0
      ? sortedEntries[0].weight
      : DEFAULT_START_WEIGHT;
  const baseDateStr =
    sortedEntries.length > 0
      ? sortedEntries[0].date
      : DEFAULT_START_DATE_STR;

  const {
    chartData,
    totalDays,
    daysCompleted,
    expectedToday,
    lastEntry,
    projectedText,
  } = useWeightChartData(sortedEntries, baseWeight, baseDateStr);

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
    if (window.confirm("Clear all weight entries?")) {
      setEntries([]);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <div className="chip chip-weight">
            <WeightIcon />
            <span>Weight Journey to 72 kg</span>
          </div>
          <h2 className="page-title">Track your weight vs expected line</h2>
          <p className="text-muted">
            Target: <strong>72 kg</strong> on <strong>10 April 2026</strong>.
            Enter your weight whenever you like and see actual vs expected.
          </p>
        </div>
        <button
          className="link-button"
          onClick={() => onNavigate("chant")}
        >
          <ChantIcon />
          <span>Go to Chanting Tracker</span>
        </button>
      </div>

      <div className="two-column">
        <div className="col">
          <div className="card">
            <WeightSummaryHeader
              baseDateStr={baseDateStr}
              baseWeight={baseWeight}
              expectedToday={expectedToday}
              lastEntry={lastEntry}
              totalDays={totalDays}
              daysCompleted={daysCompleted}
              projectedText={projectedText}
            />
            <div className="chart-container">
              <WeightChart data={chartData} targetWeight={TARGET_WEIGHT} />
            </div>
          </div>

          <div className="card">
            <WeightEntryForm onAdd={handleAdd} />
          </div>
        </div>

        <div className="col">
          <WeightStatsCards
            sortedEntries={sortedEntries}
            targetWeight={TARGET_WEIGHT}
          />
          <div className="card">
            <WeightHistoryTable
              sortedEntries={sortedEntries}
              onDelete={handleDelete}
            />
          </div>
          <div className="card danger-card">
            <h4>Reset all weight data</h4>
            <p>
              Clears all weight entries stored in your browser. Use only if you
              want to restart the journey.
            </p>
            <button className="danger-button" onClick={handleReset}>
              Reset weight data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- data hook ---- */

function useWeightChartData(sortedEntries, baseWeight, baseDateStr) {
  const targetDate = parseDateString(TARGET_DATE_STR);
  const baseDate = parseDateString(baseDateStr);
  const totalDays = Math.max(daysBetween(baseDate, targetDate), 1);

  const today = new Date();
  const daysCompleted = Math.min(
    Math.max(daysBetween(baseDate, today), 0),
    totalDays
  );

  const byDate = {};
  sortedEntries.forEach((e) => (byDate[e.date] = e));

  const data = [];
  for (let i = 0; i <= totalDays; i++) {
    const currentDate = addDays(baseDate, i);
    const dateStr = formatDateToInputValue(currentDate);
    const t = i / totalDays;
    const expected = baseWeight + (TARGET_WEIGHT - baseWeight) * t;
    const actual = byDate[dateStr]?.weight ?? null;

    data.push({
      dateStr,
      label: prettifyDate(dateStr),
      expected: Number(expected.toFixed(1)),
      actual,
    });
  }

  const tToday = daysCompleted / totalDays;
  const expectedToday =
    baseWeight + (TARGET_WEIGHT - baseWeight) * tToday;

  const lastEntry =
    sortedEntries.length > 0
      ? sortedEntries[sortedEntries.length - 1]
      : null;

  let projectedText = "Stay consistent to reach 72 kg on time.";
  if (lastEntry) {
    const lastDate = parseDateString(lastEntry.date);
    const idx = Math.max(daysBetween(baseDate, lastDate), 0);
    const t = Math.min(idx / totalDays, 1);
    const expectedAtLast =
      baseWeight + (TARGET_WEIGHT - baseWeight) * t;
    const diff = lastEntry.weight - expectedAtLast;
    if (diff <= -1.5) {
      projectedText =
        "You are ahead of the expected line. You might reach 72 kg earlier than 10 April 2026 if this continues.";
    } else if (diff >= 1.5) {
      projectedText =
        "You are above the expected line. Tighten diet and consistency to stay on track for 72 kg by 10 April 2026.";
    } else {
      projectedText =
        "You are close to the expected line. Keep going steadily to hit 72 kg on time.";
    }
  }

  return {
    chartData: data,
    totalDays,
    daysCompleted,
    expectedToday: Number(expectedToday.toFixed(1)),
    lastEntry,
    projectedText,
  };
}

/* ---- header ---- */

function WeightSummaryHeader({
  baseDateStr,
  baseWeight,
  expectedToday,
  lastEntry,
  totalDays,
  daysCompleted,
  projectedText,
}) {
  const baseLabel = prettifyDate(baseDateStr);
  const targetLabel = prettifyDate(TARGET_DATE_STR);
  const progressPercent = Math.round((daysCompleted / totalDays) * 100);

  let status = "Log your first weight to start the journey.";
  if (lastEntry) {
    const diffFromStart = baseWeight - lastEntry.weight;
    status = `Started at ${baseWeight.toFixed(
      1
    )} kg, now ${lastEntry.weight.toFixed(
      1
    )} kg. Change: ${diffFromStart >= 0 ? "-" : "+"}${Math.abs(
      diffFromStart
    ).toFixed(1)} kg from start. Last entry on ${prettifyDate(
      lastEntry.date
    )}.`;
  }

  return (
    <div className="weight-summary">
      <div className="weight-summary-top">
        <div>
          <p className="text-muted small">
            Base:{" "}
            <strong>
              {baseWeight.toFixed(1)} kg on {baseLabel}
            </strong>{" "}
            | Target: <strong>72 kg on {targetLabel}</strong>
          </p>
          <p className="text-muted small">
            Expected today:{" "}
            <strong className="accent">
              {expectedToday.toFixed(1)} kg
            </strong>
          </p>
          <p className="small">{status}</p>
        </div>
        <div className="progress-box">
          <span className="small">
            Journey progress: {progressPercent}% of days
          </span>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="small">
            {daysCompleted}/{totalDays} days
          </span>
        </div>
      </div>
      <p className="small text-muted">{projectedText}</p>
    </div>
  );
}

/* ---- chart ---- */

function WeightChart({ data, targetWeight }) {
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
          domain={["auto", "auto"]}
        />
        <Tooltip
          contentStyle={{
            background: "#020617",
            border: "1px solid #64748b",
            borderRadius: 12,
            fontSize: 12,
          }}
          labelFormatter={(l) => `Date: ${l}`}
          formatter={(v, name) => [
            `${v} kg`,
            name === "expected" ? "Expected" : "Actual",
          ]}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <ReferenceLine
          y={targetWeight}
          stroke="#22c55e"
          strokeDasharray="4 4"
          label={{
            value: `Target ${targetWeight} kg`,
            fill: "#22c55e",
            fontSize: 11,
            position: "insideTopRight",
          }}
        />
        <Area
          type="monotone"
          dataKey="expected"
          stroke="#ec4899"
          fill="#f472b633"
          strokeWidth={2}
          dot={false}
          name="expected"
        />
        <Area
          type="monotone"
          dataKey="actual"
          stroke="#38bdf8"
          fill="#38bdf833"
          strokeWidth={2}
          dot={{ r: 3 }}
          connectNulls
          name="actual"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ---- form ---- */

function WeightEntryForm({ onAdd }) {
  const today = formatDateToInputValue(new Date());
  const [date, setDate] = useState(today);
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseFloat(weight);
    if (!num || num <= 0) {
      alert("Please enter a valid weight (kg).");
      return;
    }
    onAdd({
      date,
      weight: Number(num.toFixed(1)),
      note: note.trim() || null,
    });
    setWeight("");
    setNote("");
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-header-row">
        <div>
          <h3>Log / update weight</h3>
          <p className="small text-muted">
            If this date already has an entry, it will be updated.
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
          <label>Weight (kg)</label>
          <input
            type="number"
            step="0.1"
            min="20"
            max="300"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 98.4"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Note (optional)</label>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Example: 108 surya, clean diet, slept 7 hours."
        />
      </div>

      <div className="form-footer-row">
        <button className="primary-button" type="submit">
          Save weight entry
          <ArrowRightIcon />
        </button>
        <p className="small text-muted">
          Tip: Log at the same time daily (e.g. after waking & bathroom).
        </p>
      </div>
    </form>
  );
}

/* ---- stats ---- */

function WeightStatsCards({ sortedEntries, targetWeight }) {
  if (sortedEntries.length === 0) {
    return (
      <div className="card">
        <h4>No weight entries yet</h4>
        <p className="text-muted small">
          Start by logging your first weight. Then this section will show trend
          and weekly averages.
        </p>
      </div>
    );
  }

  const first = sortedEntries[0];
  const last = sortedEntries[sortedEntries.length - 1];
  const startDate = parseDateString(first.date);
  const endDate = parseDateString(last.date);
  const days = Math.max(daysBetween(startDate, endDate), 1);
  const diff = first.weight - last.weight;
  const perDay = diff / days;
  const perWeek = perDay * 7;
  const diffToTarget = last.weight - targetWeight;

  return (
    <div className="weight-stats-stack">
      <div className="card">
        <p className="small text-muted">Your weight trend</p>
        <div className="stats-grid">
          <div>
            <p className="small text-muted">Start</p>
            <p className="stats-value">{first.weight.toFixed(1)} kg</p>
            <p className="small text-muted">{prettifyDate(first.date)}</p>
          </div>
          <div>
            <p className="small text-muted">Latest</p>
            <p className="stats-value">{last.weight.toFixed(1)} kg</p>
            <p className="small text-muted">{prettifyDate(last.date)}</p>
          </div>
          <div>
            <p className="small text-muted">Change</p>
            <p className={`stats-value ${diff >= 0 ? "green" : "red"}`}>
              {diff >= 0 ? "-" : "+"}
              {Math.abs(diff).toFixed(1)} kg
            </p>
            <p className="small text-muted">{days} days</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="stats-grid-2">
          <div>
            <p className="small text-muted">Avg loss per week</p>
            <p className={`stats-value ${perWeek >= 0 ? "green" : "red"}`}>
              {perWeek >= 0 ? "-" : "+"}
              {Math.abs(perWeek).toFixed(1)} kg
            </p>
          </div>
          <div>
            <p className="small text-muted">To target 72 kg</p>
            <p
              className={`stats-value ${
                diffToTarget >= 0 ? "amber" : "green"
              }`}
            >
              {diffToTarget.toFixed(1)} kg
            </p>
          </div>
        </div>
        <p className="small text-muted">
          Healthy zone: around 0.8 – 2.0 kg loss per week.
        </p>
      </div>
    </div>
  );
}

/* ---- history ---- */

function WeightHistoryTable({ sortedEntries, onDelete }) {
  if (sortedEntries.length === 0) {
    return (
      <div>
        <h4>Weight log will appear here</h4>
        <p className="small text-muted">
          All your logged dates & weights will show up in a scrollable list.
        </p>
      </div>
    );
  }

  return (
    <div className="history">
      <div className="history-header">
        <h4>Weight log ({sortedEntries.length} entries)</h4>
      </div>
      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight (kg)</th>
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
                  <td className="right">{e.weight.toFixed(1)}</td>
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
        Data is stored only in this browser. Clearing storage will remove it.
      </p>
    </div>
  );
}
