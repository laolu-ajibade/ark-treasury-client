"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

interface DateRangePickerProps {
  from: string;
  to: string;
  onApply: (from: string, to: string) => void;
}

interface DatePreset {
  id: string;
  label: string;
  from: string;
  to: string;
  sublabel: string;
}

interface PresetGroup {
  heading: string;
  items: DatePreset[];
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MONTH_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
  };
}

function addDays(iso: string, delta: number): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return iso;
  const d = new Date(Date.UTC(parsed.year, parsed.month, parsed.day + delta));
  return d.toISOString().slice(0, 10);
}

function getTodayWatIso(): string {
  return new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

function formatShortDate(iso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  return `${MONTH_SHORT[p.month]} ${p.day}`;
}

function formatRangeSublabel(from: string, to: string): string {
  if (!from && !to) return "No limit";
  if (from && to) {
    if (from === to) return formatShortDate(from);
    const pFrom = parseIsoDate(from);
    const pTo = parseIsoDate(to);
    if (pFrom && pTo && pFrom.year === pTo.year && pFrom.month === pTo.month) {
      return `${MONTH_SHORT[pFrom.month]} ${pFrom.day} – ${pTo.day}`;
    }
    return `${formatShortDate(from)} – ${formatShortDate(to)}`;
  }
  return from ? `From ${formatShortDate(from)}` : `Until ${formatShortDate(to)}`;
}

function buildPresetGroups(todayIso: string): PresetGroup[] {
  const today = parseIsoDate(todayIso) ?? { year: 2026, month: 11, day: 26 };
  const yesterday = addDays(todayIso, -1);
  const last7From = addDays(todayIso, -6);
  const last30From = addDays(todayIso, -29);
  const last90From = addDays(todayIso, -89);

  const dayOfWeek = new Date(Date.UTC(today.year, today.month, today.day)).getUTCDay();
  const thisWeekFrom = addDays(todayIso, -dayOfWeek);
  const lastWeekFrom = addDays(thisWeekFrom, -7);
  const lastWeekTo = addDays(thisWeekFrom, -1);

  const thisMonthFrom = toIsoDate(today.year, today.month, 1);
  const prevMonthDate = new Date(Date.UTC(today.year, today.month - 1, 1));
  const prevMonthEndDate = new Date(Date.UTC(today.year, today.month, 0));
  const lastMonthFrom = prevMonthDate.toISOString().slice(0, 10);
  const lastMonthTo = prevMonthEndDate.toISOString().slice(0, 10);

  const qStartMonth = Math.floor(today.month / 3) * 3;
  const thisQuarterFrom = toIsoDate(today.year, qStartMonth, 1);
  const prevQStart = new Date(Date.UTC(today.year, qStartMonth - 3, 1));
  const prevQEnd = new Date(Date.UTC(today.year, qStartMonth, 0));
  const lastQuarterFrom = prevQStart.toISOString().slice(0, 10);
  const lastQuarterTo = prevQEnd.toISOString().slice(0, 10);
  const thisYearFrom = toIsoDate(today.year, 0, 1);

  return [
    {
      heading: "DAYS",
      items: [
        { id: "all", label: "All dates", from: "", to: "", sublabel: "No limit" },
        {
          id: "today",
          label: "Today",
          from: todayIso,
          to: todayIso,
          sublabel: formatShortDate(todayIso),
        },
        {
          id: "yesterday",
          label: "Yesterday",
          from: yesterday,
          to: yesterday,
          sublabel: formatShortDate(yesterday),
        },
        {
          id: "last7",
          label: "Last 7 days",
          from: last7From,
          to: todayIso,
          sublabel: formatRangeSublabel(last7From, todayIso),
        },
        {
          id: "last30",
          label: "Last 30 days",
          from: last30From,
          to: todayIso,
          sublabel: formatRangeSublabel(last30From, todayIso),
        },
        {
          id: "last90",
          label: "Last 90 days",
          from: last90From,
          to: todayIso,
          sublabel: formatRangeSublabel(last90From, todayIso),
        },
      ],
    },
    {
      heading: "WEEKS AND MONTHS",
      items: [
        {
          id: "thisWeek",
          label: "This week",
          from: thisWeekFrom,
          to: todayIso,
          sublabel: formatRangeSublabel(thisWeekFrom, todayIso),
        },
        {
          id: "lastWeek",
          label: "Last week",
          from: lastWeekFrom,
          to: lastWeekTo,
          sublabel: formatRangeSublabel(lastWeekFrom, lastWeekTo),
        },
        {
          id: "thisMonth",
          label: "This month",
          from: thisMonthFrom,
          to: todayIso,
          sublabel: formatRangeSublabel(thisMonthFrom, todayIso),
        },
        {
          id: "lastMonth",
          label: "Last month",
          from: lastMonthFrom,
          to: lastMonthTo,
          sublabel: formatRangeSublabel(lastMonthFrom, lastMonthTo),
        },
      ],
    },
    {
      heading: "QUARTERS AND YEARS",
      items: [
        {
          id: "thisQuarter",
          label: "This quarter",
          from: thisQuarterFrom,
          to: todayIso,
          sublabel: formatRangeSublabel(thisQuarterFrom, todayIso),
        },
        {
          id: "lastQuarter",
          label: "Last quarter",
          from: lastQuarterFrom,
          to: lastQuarterTo,
          sublabel: formatRangeSublabel(lastQuarterFrom, lastQuarterTo),
        },
        {
          id: "thisYear",
          label: "This year",
          from: thisYearFrom,
          to: todayIso,
          sublabel: formatRangeSublabel(thisYearFrom, todayIso),
        },
      ],
    },
  ];
}

function getMonthCells(
  year: number,
  monthIndex: number,
): Array<{ key: string; iso: string | null }> {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: Array<{ key: string; iso: string | null }> = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push({ key: `${year}-${monthIndex}-pad-${i}`, iso: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = toIsoDate(year, monthIndex, d);
    cells.push({ key: iso, iso });
  }
  return cells;
}

export function DateRangePicker({ from, to, onApply }: DateRangePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(from);
  const [draftTo, setDraftTo] = useState(to);

  const todayIso = useMemo(() => getTodayWatIso(), []);
  const todayParsed = useMemo(
    () => parseIsoDate(todayIso) ?? { year: 2026, month: 11, day: 26 },
    [todayIso],
  );
  const [rightMonth, setRightMonth] = useState<{ year: number; month: number }>({
    year: todayParsed.year,
    month: todayParsed.month,
  });

  const presetGroups = useMemo(() => buildPresetGroups(todayIso), [todayIso]);
  const allPresets = useMemo(() => presetGroups.flatMap((g) => g.items), [presetGroups]);

  useEffect(() => {
    if (!open) return;
    setDraftFrom(from);
    setDraftTo(to);
    const anchor = parseIsoDate(to || from);
    if (anchor) {
      setRightMonth({ year: anchor.year, month: anchor.month });
    }
  }, [open, from, to]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const leftMonth = useMemo(() => {
    if (rightMonth.month === 0) return { year: rightMonth.year - 1, month: 11 };
    return { year: rightMonth.year, month: rightMonth.month - 1 };
  }, [rightMonth]);

  const shiftMonths = (delta: number) => {
    setRightMonth((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  };

  const handleDayClick = (iso: string) => {
    if (!draftFrom || (draftFrom && draftTo)) {
      setDraftFrom(iso);
      setDraftTo("");
      return;
    }
    if (iso < draftFrom) {
      setDraftTo(draftFrom);
      setDraftFrom(iso);
    } else {
      setDraftTo(iso);
    }
  };

  const activeAppliedPreset = allPresets.find((p) => p.from === from && p.to === to);
  const triggerLabel = activeAppliedPreset
    ? activeAppliedPreset.label
    : formatRangeSublabel(from, to);

  const activeDraftPreset = allPresets.find((p) => p.from === draftFrom && p.to === draftTo);
  const summaryLabel = activeDraftPreset
    ? `${activeDraftPreset.label} · ${activeDraftPreset.sublabel}`
    : formatRangeSublabel(draftFrom, draftTo);

  const renderMonth = (year: number, monthIndex: number, showPrev: boolean, showNext: boolean) => {
    const cells = getMonthCells(year, monthIndex);
    return (
      <div className="flex-1 min-w-[210px]">
        <div className="flex items-center justify-between mb-3 h-7">
          {showPrev ? (
            <button
              type="button"
              onClick={() => shiftMonths(-1)}
              aria-label="Previous month"
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-on-surface cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="w-7" />
          )}
          <span className="text-xs font-semibold text-on-surface">
            {MONTH_LONG[monthIndex]} {year}
          </span>
          {showNext ? (
            <button
              type="button"
              onClick={() => shiftMonths(1)}
              aria-label="Next month"
              className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-on-surface cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="w-7" />
          )}
        </div>

        <div className="grid grid-cols-7 gap-y-1 text-center">
          {WEEKDAYS.map((dayLabel, idx) => (
            <span
              key={`${year}-${monthIndex}-wd-${idx}-${dayLabel}`}
              className="text-[11px] font-medium text-on-surface-variant py-1"
            >
              {dayLabel}
            </span>
          ))}
          {cells.map((cell) => {
            if (!cell.iso) {
              return <span key={cell.key} className="h-8" />;
            }
            const iso = cell.iso;
            const dayNum = Number(iso.slice(-2));
            const isStart = Boolean(draftFrom && iso === draftFrom);
            const isEnd = Boolean(draftTo && iso === draftTo);
            const isInRange = Boolean(draftFrom && draftTo && iso > draftFrom && iso < draftTo);
            const isToday = iso === todayIso;

            return (
              <div
                key={iso}
                className={`h-8 flex items-center justify-center ${
                  isInRange ? "bg-secondary-container/50" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleDayClick(iso)}
                  className={`h-8 w-8 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    isStart || isEnd
                      ? "bg-primary text-on-primary font-semibold"
                      : isToday
                        ? "border border-primary text-primary font-semibold hover:bg-secondary-container/40"
                        : "text-on-surface hover:bg-surface-container-low"
                  }`}
                >
                  {dayNum}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={from || to ? `Date filter: ${triggerLabel}` : "Filter by date range"}
        aria-label={from || to ? `Date filter: ${triggerLabel}` : "Filter by date range"}
        className={`h-9 w-8 inline-flex items-center justify-center rounded-md text-primary transition-colors cursor-pointer ${
          from || to ? "bg-primary/10" : "hover:bg-primary/10"
        }`}
      >
        <Calendar className="w-4 h-4" />
      </button>

      {open ? (
        <div className="fixed inset-x-4 top-20 mx-auto md:mx-0 md:inset-x-auto md:absolute md:left-0 lg:left-auto lg:right-0 md:top-11 z-50 w-auto md:w-[680px] max-w-[calc(100vw-2rem)] max-h-[85vh] overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg">
          <div className="flex flex-col sm:flex-row">
            {/* Presets sidebar */}
            <div className="sm:w-52 border-b sm:border-b-0 sm:border-r border-outline-variant p-3 space-y-3 max-h-60 sm:max-h-[360px] overflow-y-auto no-scrollbar">
              {presetGroups.map((group) => (
                <div key={group.heading} className="space-y-0.5">
                  <p className="px-2 py-1 text-[10px] font-semibold tracking-wider text-on-surface-variant">
                    {group.heading}
                  </p>
                  {group.items.map((preset) => {
                    const isSelected = preset.from === draftFrom && preset.to === draftTo;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraftFrom(preset.from);
                          setDraftTo(preset.to);
                          const anchor = parseIsoDate(preset.to || preset.from);
                          if (anchor) setRightMonth({ year: anchor.year, month: anchor.month });
                        }}
                        className={`w-full px-2 py-1.5 rounded-md flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-secondary-container/60 text-primary font-semibold"
                            : "text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        <span className="truncate">{preset.label}</span>
                        <span className="text-[11px] text-on-surface-variant shrink-0">
                          {preset.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Right calendars + inputs */}
            <div className="flex-1 flex flex-col justify-between">
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-on-surface-variant">From</span>
                    <input
                      type="date"
                      value={draftFrom}
                      onChange={(e) => setDraftFrom(e.target.value)}
                      className="w-full h-9 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-on-surface-variant">To</span>
                    <input
                      type="date"
                      value={draftTo}
                      onChange={(e) => setDraftTo(e.target.value)}
                      className="w-full h-9 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                    />
                  </label>
                </div>

                <div className="flex flex-col md:flex-row gap-5">
                  {renderMonth(leftMonth.year, leftMonth.month, true, false)}
                  {renderMonth(rightMonth.year, rightMonth.month, false, true)}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-outline-variant bg-surface-container-low/50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-on-surface truncate">{summaryLabel}</p>
                  <p className="text-[11px] text-on-surface-variant">Click Apply to filter</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="h-8 px-3 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const finalFrom =
                        draftFrom && draftTo && draftFrom > draftTo ? draftTo : draftFrom;
                      const finalTo =
                        draftFrom && draftTo && draftFrom > draftTo ? draftFrom : draftTo;
                      onApply(finalFrom, finalTo);
                      setOpen(false);
                    }}
                    className="h-8 px-3.5 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
