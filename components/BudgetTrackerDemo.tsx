"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type CurrencyCode = "SEK" | "USD" | "EUR";
type Expense = {
  id: string;
  name: string;
  date: string;
  amount: number;
  category: string;
};

type StoredState = {
  version: 1;
  expenses: Expense[];
  income: number;
  budget: number;
  goal: number;
  saved: number;
  currency: CurrencyCode;
};

const STORAGE_KEY = "sbt-webbdemo-v1";
const CATEGORIES = [
  "Mat",
  "Transport",
  "Boende",
  "Nöje",
  "Räkningar",
  "Övrigt",
] as const;

const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; prefix: boolean; label: string }
> = {
  SEK: { symbol: "kr", prefix: false, label: "SEK (kr)" },
  USD: { symbol: "$", prefix: true, label: "USD ($)" },
  EUR: { symbol: "€", prefix: true, label: "EUR (€)" },
};

const EMPTY_STATE: StoredState = {
  version: 1,
  expenses: [],
  income: 0,
  budget: 0,
  goal: 0,
  saved: 0,
  currency: "SEK",
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
}

function parseIsoDate(raw: string) {
  const value = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return value;
}

function parseUserNumber(raw: string) {
  const cleaned = raw
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(/\u2212/g, "-")
    .replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    throw new Error("invalid");
  }
  const value = Number(cleaned);
  if (!Number.isFinite(value)) throw new Error("invalid");
  return value;
}

function toCents(value: number) {
  return Math.round(value * 100);
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function sumAmounts(amounts: number[]) {
  return amounts.reduce((sum, value) => sum + toCents(value), 0) / 100;
}

function formatAmount(value: number) {
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
  const cents = Math.round(rounded * 100);
  const whole = Math.floor(cents / 100);
  const frac = cents % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${value < 0 ? "-" : ""}${grouped}${frac ? `.${pad2(frac)}` : ""}`;
}

function formatMoney(value: number, currency: CurrencyCode) {
  const info = CURRENCIES[currency];
  const num = formatAmount(value);
  return info.prefix ? `${info.symbol} ${num}` : `${num} ${info.symbol}`;
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `e-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function sanitizeStored(raw: unknown): StoredState {
  if (!raw || typeof raw !== "object") return { ...EMPTY_STATE };
  const data = raw as Record<string, unknown>;
  const expenses: Expense[] = [];
  if (Array.isArray(data.expenses)) {
    for (const item of data.expenses) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const name = String(row.name ?? "").trim();
      const date = parseIsoDate(String(row.date ?? ""));
      const amount = Number(row.amount);
      const category = CATEGORIES.includes(
        String(row.category) as (typeof CATEGORIES)[number],
      )
        ? String(row.category)
        : "Övrigt";
      if (!name || !date || !Number.isFinite(amount) || amount < 0) continue;
      expenses.push({
        id: String(row.id || makeId()),
        name,
        date,
        amount: roundMoney(amount),
        category,
      });
    }
  }
  const numberOrZero = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? roundMoney(n) : 0;
  };
  const currency = String(data.currency) as CurrencyCode;
  return {
    version: 1,
    expenses,
    income: numberOrZero(data.income),
    budget: numberOrZero(data.budget),
    goal: numberOrZero(data.goal),
    saved: numberOrZero(data.saved),
    currency: currency in CURRENCIES ? currency : "SEK",
  };
}

function sampleState(): StoredState {
  const month = currentMonthKey();
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 15);
  const prevMonth = `${prev.getFullYear()}-${pad2(prev.getMonth() + 1)}`;
  const rows: Array<[string, string, number, string]> = [
    ["Matbutiken", `${month}-02`, 420.5, "Mat"],
    ["Månadskort buss", `${month}-03`, 650, "Transport"],
    ["Hyra", `${month}-01`, 6500, "Boende"],
    ["Bio", `${month}-05`, 145, "Nöje"],
    ["Elräkning", `${month}-08`, 890, "Räkningar"],
    ["Fika", `${prevMonth}-15`, 65, "Mat"],
  ];
  return {
    version: 1,
    expenses: rows.map(([name, date, amount, category]) => ({
      id: makeId(),
      name,
      date,
      amount,
      category,
    })),
    income: 25000,
    budget: 18000,
    goal: 30000,
    saved: 8500,
    currency: "SEK",
  };
}

export default function BudgetTrackerDemo() {
  const [hydrated, setHydrated] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState(0);
  const [budget, setBudget] = useState(0);
  const [goal, setGoal] = useState(0);
  const [saved, setSaved] = useState(0);
  const [currency, setCurrency] = useState<CurrencyCode>("SEK");

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("");
  const [storageError, setStorageError] = useState("");

  const [incomeDraft, setIncomeDraft] = useState("0");
  const [budgetId, setBudgetDraft] = useState("0");
  const [goalDraft, setGoalDraft] = useState("0");
  const [savedDraft, setSavedDraft] = useState("0");
  const [financeError, setFinanceError] = useState("");
  const [savingsError, setSavingsError] = useState("");

  const [filterName, setFilterName] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);

  const persist = useCallback((next: StoredState) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setStorageError("");
      return true;
    } catch {
      setStorageError(
        "Kunde inte spara i webbläsaren (lagringen är full eller blockerad). Ändringarna finns kvar så länge sidan är öppen.",
      );
      return false;
    }
  }, []);

  useEffect(() => {
    // Load local data after mount so the server-rendered markup stays stable.
    const timer = window.setTimeout(() => {
      let loaded: StoredState = { ...EMPTY_STATE };
      let note = "";
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          loaded = sanitizeStored(JSON.parse(raw));
        }
      } catch {
        note =
          "Sparad data kunde inte läsas och startades tom. Du kan rensa den sparade datan längst ned.";
      }
      setExpenses(loaded.expenses);
      setIncome(loaded.income);
      setBudget(loaded.budget);
      setGoal(loaded.goal);
      setSaved(loaded.saved);
      setCurrency(loaded.currency);
      setIncomeDraft(formatAmount(loaded.income));
      setBudgetDraft(formatAmount(loaded.budget));
      setGoalDraft(formatAmount(loaded.goal));
      setSavedDraft(formatAmount(loaded.saved));
      setDate(todayIso());
      if (note) setStatus(note);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const monthKey = currentMonthKey();

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(monthKey)),
    [expenses, monthKey],
  );

  const spentThisMonth = useMemo(
    () => sumAmounts(monthExpenses.map((e) => e.amount)),
    [monthExpenses],
  );

  const moneyLeft = roundMoney(income - spentThisMonth);
  const budgetPct = budget > 0 ? (spentThisMonth / budget) * 100 : 0;
  const budgetRemaining = roundMoney(budget - spentThisMonth);

  const daysLeft = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    return Math.max(1, daysInMonth - now.getDate() + 1);
  }, []);

  const dailyBudget = budget > 0 ? Math.max(0, budgetRemaining) / daysLeft : null;

  const categoryTotals = useMemo(() => {
    const totals = new Map<string, number>();
    for (const item of monthExpenses) {
      totals.set(item.category, (totals.get(item.category) ?? 0) + toCents(item.amount));
    }
    return [...totals.entries()]
      .map(([cat, cents]) => ({ cat, total: cents / 100 }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total || a.cat.localeCompare(b.cat, "sv"));
  }, [monthExpenses]);

  const topCategory = categoryTotals[0] ?? null;

  const sortedExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.name.localeCompare(b.name, "sv");
    });
  }, [expenses]);

  const filtered = useMemo(() => {
    const n = filterName.trim().toLowerCase();
    const c = filterCategory;
    const d = filterDate.trim();
    return sortedExpenses.filter((item) => {
      if (n && !item.name.toLowerCase().includes(n)) return false;
      if (c && item.category !== c) return false;
      if (d && !item.date.includes(d)) return false;
      return true;
    });
  }, [sortedExpenses, filterName, filterCategory, filterDate]);

  const filtersOn = Boolean(filterName.trim() || filterCategory || filterDate.trim());
  const filteredTotal = sumAmounts(filtered.map((e) => e.amount));
  const allTotal = sumAmounts(expenses.map((e) => e.amount));

  const savingsRemaining = Math.max(0, roundMoney(goal - saved));
  const savingsPct = goal > 0 ? Math.min(100, (saved / goal) * 100) : 0;

  const announce = (message: string) => setStatus(message);

  function snapshot(overrides: Partial<StoredState> = {}): StoredState {
    return {
      version: 1,
      expenses,
      income,
      budget,
      goal,
      saved,
      currency,
      ...overrides,
    };
  }

  function addExpense(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    const cleanName = name.trim();
    const cleanDateRaw = date.trim();
    const cleanAmountRaw = amount.trim();
    const cleanCategory = category;

    if (!cleanName) {
      setFormError("Ange ett namn.");
      nameRef.current?.focus();
      return;
    }
    if (!cleanDateRaw) {
      setFormError("Ange ett datum i formatet ÅÅÅÅ-MM-DD.");
      dateRef.current?.focus();
      return;
    }
    const iso = parseIsoDate(cleanDateRaw);
    if (!iso) {
      setFormError("Datumet måste finnas och ha formatet ÅÅÅÅ-MM-DD.");
      dateRef.current?.focus();
      return;
    }
    if (!cleanAmountRaw) {
      setFormError("Ange ett belopp.");
      amountRef.current?.focus();
      return;
    }
    let parsed: number;
    try {
      parsed = parseUserNumber(cleanAmountRaw);
    } catch {
      setFormError("Ange ett giltigt belopp, till exempel 120 eller 120,50.");
      amountRef.current?.focus();
      return;
    }
    if (parsed < 0) {
      setFormError("Beloppet kan inte vara negativt.");
      amountRef.current?.focus();
      return;
    }
    if (!CATEGORIES.includes(cleanCategory as (typeof CATEGORIES)[number])) {
      setFormError("Välj en kategori.");
      categoryRef.current?.focus();
      return;
    }

    const expense: Expense = {
      id: makeId(),
      name: cleanName,
      date: iso,
      amount: roundMoney(parsed),
      category: cleanCategory,
    };
    const nextExpenses = [...expenses, expense];
    setExpenses(nextExpenses);
    persist(snapshot({ expenses: nextExpenses }));
    setName("");
    setAmount("");
    setDate(todayIso());
    setCategory(CATEGORIES[0]);
    announce(`Utgiften "${cleanName}" lades till.`);
    nameRef.current?.focus();
  }

  function saveFinance(event: React.FormEvent) {
    event.preventDefault();
    setFinanceError("");
    try {
      const nextIncome = incomeDraft.trim() ? parseUserNumber(incomeDraft) : 0;
      const nextBudget = budgetId.trim() ? parseUserNumber(budgetId) : 0;
      if (nextIncome < 0 || nextBudget < 0) {
        setFinanceError("Inkomst och budget kan inte vara negativa.");
        return;
      }
      const cleanIncome = roundMoney(nextIncome);
      const cleanBudget = roundMoney(nextBudget);
      setIncome(cleanIncome);
      setBudget(cleanBudget);
      persist(snapshot({ income: cleanIncome, budget: cleanBudget }));
      setIncomeDraft(formatAmount(roundMoney(nextIncome)));
      setBudgetDraft(formatAmount(roundMoney(nextBudget)));
      announce("Inkomst och budget sparades lokalt.");
    } catch {
      setFinanceError("Ange giltiga tal, till exempel 25000 eller 25 000.");
    }
  }

  function saveSavings(event: React.FormEvent) {
    event.preventDefault();
    setSavingsError("");
    try {
      const nextGoal = goalDraft.trim() ? parseUserNumber(goalDraft) : 0;
      const nextSaved = savedDraft.trim() ? parseUserNumber(savedDraft) : 0;
      if (nextGoal < 0 || nextSaved < 0) {
        setSavingsError("Sparmål och sparat belopp kan inte vara negativa.");
        return;
      }
      const cleanGoal = roundMoney(nextGoal);
      const cleanSaved = roundMoney(nextSaved);
      setGoal(cleanGoal);
      setSaved(cleanSaved);
      persist(snapshot({ goal: cleanGoal, saved: cleanSaved }));
      setGoalDraft(formatAmount(roundMoney(nextGoal)));
      setSavedDraft(formatAmount(roundMoney(nextSaved)));
      announce("Sparmålet sparades lokalt.");
    } catch {
      setSavingsError("Ange giltiga tal för sparmålet.");
    }
  }

  function removeExpense(id: string, label: string) {
    const nextExpenses = expenses.filter((e) => e.id !== id);
    setExpenses(nextExpenses);
    persist(snapshot({ expenses: nextExpenses }));
    announce(`Utgiften "${label}" togs bort.`);
  }

  function resetMonth() {
    if (monthExpenses.length === 0) {
      announce("Det finns inga utgifter den här månaden att rensa.");
      return;
    }
    const ok = window.confirm(
      `Ta bort ${monthExpenses.length} utgift(er) från den här månaden? Äldre utgifter behålls.`,
    );
    if (!ok) return;
    const nextExpenses = expenses.filter((e) => !e.date.startsWith(monthKey));
    setExpenses(nextExpenses);
    persist(snapshot({ expenses: nextExpenses }));
    announce("Den här månadens utgifter rensades.");
  }

  function clearAll() {
    const ok = window.confirm(
      "Rensa all sparad data i webbläsaren för den här demon? Detta kan inte ångras.",
    );
    if (!ok) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore, state is still cleared below */
    }
    setExpenses([]);
    setIncome(0);
    setBudget(0);
    setGoal(0);
    setSaved(0);
    setCurrency("SEK");
    setIncomeDraft("0");
    setBudgetDraft("0");
    setGoalDraft("0");
    setSavedDraft("0");
    setName("");
    setAmount("");
    setDate(todayIso());
    setCategory(CATEGORIES[0]);
    setFilterName("");
    setFilterCategory("");
    setFilterDate("");
    setFormError("");
    setFinanceError("");
    setSavingsError("");
    setStorageError("");
    announce("All sparad data är rensad. Demon är tom igen.");
  }

  function loadSample() {
    if (
      expenses.length > 0 &&
      !window.confirm(
        "Ersätta nuvarande utgifter med syntetiska exempeldata? Dina sparade utgifter skrivs då över.",
      )
    ) {
      return;
    }
    const sample = sampleState();
    setExpenses(sample.expenses);
    setIncome(sample.income);
    setBudget(sample.budget);
    setGoal(sample.goal);
    setSaved(sample.saved);
    setCurrency(sample.currency);
    setIncomeDraft(formatAmount(sample.income));
    setBudgetDraft(formatAmount(sample.budget));
    setGoalDraft(formatAmount(sample.goal));
    setSavedDraft(formatAmount(sample.saved));
    setFilterName("");
    setFilterCategory("");
    setFilterDate("");
    persist(sample);
    announce("Exempeldata laddades. Alla namn och belopp är påhittade.");
  }

  function clearFilters() {
    setFilterName("");
    setFilterCategory("");
    setFilterDate("");
  }

  function changeCurrency(next: CurrencyCode) {
    setCurrency(next);
    persist(snapshot({ currency: next }));
    announce(`Valuta ändrad till ${CURRENCIES[next].label}.`);
  }

  const statusText = useMemo(() => {
    if (filtersOn) {
      if (expenses.length === 0) {
        return `Inga utgifter i listan · Summa: ${formatMoney(0, currency)}`;
      }
      if (filtered.length === 0) {
        return `Inga träffar · ${expenses.length} utgifter i listan · Summa (alla): ${formatMoney(
          allTotal,
          currency,
        )}`;
      }
      return `${filtered.length} av ${expenses.length} utgifter visas · Summa (filtrerat): ${formatMoney(
        filteredTotal,
        currency,
      )}`;
    }
    if (expenses.length === 0) {
      return `Inga utgifter än · Summa: ${formatMoney(0, currency)}`;
    }
    return `${expenses.length} utgifter · Summa: ${formatMoney(allTotal, currency)}`;
  }, [filtersOn, expenses.length, filtered.length, filteredTotal, allTotal, currency]);

  if (!hydrated) {
    return (
      <div className="budget-demo" data-hydrated="false">
        <p className="budget-hint">Laddar demon …</p>
      </div>
    );
  }

  return (
    <div className="budget-demo" data-hydrated="true">
      <div className="budget-topbar">
        <label className="budget-inline-field" htmlFor="budget-currency">
          <span>Valuta</span>
          <select
            id="budget-currency"
            value={currency}
            onChange={(e) => changeCurrency(e.target.value as CurrencyCode)}
          >
            {Object.entries(CURRENCIES).map(([code, info]) => (
              <option key={code} value={code}>
                {info.label}
              </option>
            ))}
          </select>
        </label>
        <p className="budget-storage-line">
          <span aria-hidden="true">●</span> Sparas automatiskt lokalt i din
          webbläsare. Inget skickas till servern.
        </p>
        <button type="button" className="budget-btn budget-btn--ghost" onClick={loadSample}>
          Ladda exempeldata
        </button>
      </div>

      {storageError ? (
        <p className="budget-alert" role="alert">
          {storageError}
        </p>
      ) : null}

      <div className="budget-overview" aria-label="Månadsöversikt">
        <div className="budget-metric">
          <span className="budget-metric__label">Inkomst denna månad</span>
          <strong className="budget-metric__value">{formatMoney(income, currency)}</strong>
        </div>
        <div className="budget-metric">
          <span className="budget-metric__label">Budget denna månad</span>
          <strong className="budget-metric__value">{formatMoney(budget, currency)}</strong>
        </div>
        <div className="budget-metric">
          <span className="budget-metric__label">Spenderat denna månad</span>
          <strong className="budget-metric__value">
            {formatMoney(spentThisMonth, currency)}
            {budget > 0 ? (
              <span className="budget-metric__sub"> ({Math.round(budgetPct)} % av budgeten)</span>
            ) : null}
          </strong>
        </div>
        <div className="budget-metric">
          <span className="budget-metric__label">Pengar kvar av inkomsten</span>
          <strong
            className={`budget-metric__value${
              moneyLeft < 0 ? " budget-metric__value--over" : ""
            }`}
          >
            {formatMoney(moneyLeft, currency)}
          </strong>
        </div>
      </div>

      <div className="budget-grid">
        <section className="budget-card budget-card--form" aria-labelledby="budget-add-title">
          <h2 id="budget-add-title" className="budget-card__title">
            Lägg till utgift
          </h2>
          <form onSubmit={addExpense} noValidate>
            <div className="budget-fields">
              <div className="budget-field budget-field--grow">
                <label htmlFor="budget-name">Namn</label>
                <input
                  ref={nameRef}
                  id="budget-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Till exempel Matbutiken"
                  autoComplete="off"
                />
              </div>
              <div className="budget-field">
                <label htmlFor="budget-date">Datum (ÅÅÅÅ-MM-DD)</label>
                <input
                  ref={dateRef}
                  id="budget-date"
                  name="date"
                  type="text"
                  inputMode="numeric"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="2026-12-21"
                />
              </div>
              <div className="budget-field">
                <label htmlFor="budget-amount">Belopp</label>
                <input
                  ref={amountRef}
                  id="budget-amount"
                  name="amount"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="budget-field">
                <label htmlFor="budget-category">Kategori</label>
                <select
                  ref={categoryRef}
                  id="budget-category"
                  name="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {formError ? (
              <p className="budget-error" role="alert">
                {formError}
              </p>
            ) : null}
            <div className="budget-form-actions">
              <button type="submit" className="budget-btn budget-btn--primary">
                Lägg till utgift
              </button>
              <p className="budget-hint">
                Datumet är dagens datum från start. Månadssiffrorna räknar bara
                utgifter i den här kalendermånaden.
              </p>
            </div>
          </form>
        </section>

        <section className="budget-card" aria-labelledby="budget-finance-title">
          <h2 id="budget-finance-title" className="budget-card__title">
            Inkomst, budget och sparmål
          </h2>
          <form onSubmit={saveFinance} noValidate className="budget-subform">
            <div className="budget-fields budget-fields--two">
              <div className="budget-field">
                <label htmlFor="budget-income">Inkomst per månad</label>
                <input
                  id="budget-income"
                  name="income"
                  type="text"
                  inputMode="decimal"
                  value={incomeDraft}
                  onChange={(e) => setIncomeDraft(e.target.value)}
                />
              </div>
              <div className="budget-field">
                <label htmlFor="budget-monthly-budget">Budget per månad</label>
                <input
                  id="budget-monthly-budget"
                  name="budget"
                  type="text"
                  inputMode="decimal"
                  value={budgetId}
                  onChange={(e) => setBudgetDraft(e.target.value)}
                />
              </div>
            </div>
            {financeError ? (
              <p className="budget-error" role="alert">
                {financeError}
              </p>
            ) : null}
            <button type="submit" className="budget-btn budget-btn--secondary">
              Spara inkomst och budget
            </button>
          </form>

          <div className="budget-divider" role="presentation" />

          <form onSubmit={saveSavings} noValidate className="budget-subform">
            <h3 className="budget-subtitle">Sparmål</h3>
            <div className="budget-fields budget-fields--two">
              <div className="budget-field">
                <label htmlFor="budget-goal">Sparmål</label>
                <input
                  id="budget-goal"
                  name="goal"
                  type="text"
                  inputMode="decimal"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                />
              </div>
              <div className="budget-field">
                <label htmlFor="budget-saved">Sparat hittills</label>
                <input
                  id="budget-saved"
                  name="saved"
                  type="text"
                  inputMode="decimal"
                  value={savedDraft}
                  onChange={(e) => setSavedDraft(e.target.value)}
                />
              </div>
            </div>
            {savingsError ? (
              <p className="budget-error" role="alert">
                {savingsError}
              </p>
            ) : null}
            <button type="submit" className="budget-btn budget-btn--secondary">
              Spara sparmål
            </button>
          </form>

          <div className="budget-progress-block">
            {goal > 0 ? (
              <>
                <p className="budget-progress-label">
                  <strong>{Math.round(savingsPct)} % sparat</strong> · {formatMoney(saved, currency)} av{" "}
                  {formatMoney(goal, currency)}
                </p>
                <div
                  className="budget-progress"
                  role="progressbar"
                  aria-label="Sparmål"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(savingsPct)}
                >
                  <span style={{ width: `${savingsPct}%` }} />
                </div>
                <p className="budget-hint">
                  Kvar till målet: {formatMoney(savingsRemaining, currency)}
                </p>
              </>
            ) : (
              <p className="budget-hint">
                Sätt ett sparmål för att följa hur mycket du sparat.
              </p>
            )}
          </div>
        </section>

        <section className="budget-card budget-card--summary" aria-labelledby="budget-month-title">
          <h2 id="budget-month-title" className="budget-card__title">
            Den här månaden
          </h2>
          <dl className="budget-summary-list">
            <div>
              <dt>Spenderat</dt>
              <dd>{formatMoney(spentThisMonth, currency)}</dd>
            </div>
            <div>
              <dt>Kvar av budgeten</dt>
              <dd className={budgetRemaining < 0 ? "is-over" : ""}>
                {budget > 0 ? formatMoney(budgetRemaining, currency) : "Ingen budget satt"}
              </dd>
            </div>
            <div>
              <dt>Dagar kvar i månaden</dt>
              <dd>{daysLeft}</dd>
            </div>
            <div>
              <dt>Dagsbudget kvar</dt>
              <dd>
                {dailyBudget === null
                  ? "Sätt en månadsbudget"
                  : formatMoney(dailyBudget, currency)}
              </dd>
            </div>
            <div>
              <dt>Största kategori</dt>
              <dd>
                {topCategory
                  ? `${topCategory.cat} (${formatMoney(topCategory.total, currency)})`
                  : "Ingen utgift denna månad"}
              </dd>
            </div>
          </dl>

          <div className="budget-budget-block">
            {budget > 0 ? (
              <>
                <p className="budget-progress-label">
                  <strong>{Math.round(budgetPct)} % av budgeten använd</strong>
                </p>
                <div
                  className={`budget-progress${
                    budgetPct > 100
                      ? " budget-progress--over"
                      : budgetPct >= 70
                        ? " budget-progress--warn"
                        : ""
                  }`}
                  role="progressbar"
                  aria-label="Budget använd"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(100, Math.round(budgetPct))}
                >
                  <span style={{ width: `${Math.min(100, budgetPct)}%` }} />
                </div>
                <p className="budget-health">
                  {budgetPct < 70
                    ? "Du ligger på rätt spår."
                    : budgetPct <= 100
                      ? "Du närmar dig din budget."
                      : "Du har gått över din budget."}
                </p>
              </>
            ) : (
              <p className="budget-hint">
                Sätt en månadsbudget för att se hur mycket som är kvar och hur
                mycket du kan använda per dag.
              </p>
            )}
          </div>
        </section>

        <section className="budget-card budget-card--categories" aria-labelledby="budget-cats-title">
          <h2 id="budget-cats-title" className="budget-card__title">
            Utgifter per kategori
          </h2>
          {categoryTotals.length === 0 ? (
            <p className="budget-hint">
              Inga utgifter den här månaden än. Lägg till en utgift eller ladda
              exempeldata för att se staplarna.
            </p>
          ) : (
            <ul className="budget-categories">
              {categoryTotals.map((row) => {
                const max = categoryTotals[0].total || 1;
                const width = Math.max(4, Math.round((row.total / max) * 100));
                const share = spentThisMonth > 0 ? Math.round((row.total / spentThisMonth) * 100) : 0;
                return (
                  <li key={row.cat}>
                    <div className="budget-category-head">
                      <span>{row.cat}</span>
                      <span>
                        {formatMoney(row.total, currency)} · {share} %
                      </span>
                    </div>
                    <div className="budget-category-bar" aria-hidden="true">
                      <span style={{ width: `${width}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="budget-card budget-card--list" aria-labelledby="budget-list-title">
          <div className="budget-list-head">
            <h2 id="budget-list-title" className="budget-card__title">
              Utgifter
            </h2>
            <button
              type="button"
              className="budget-btn budget-btn--ghost budget-btn--small"
              onClick={resetMonth}
            >
              Rensa den här månaden
            </button>
          </div>

          <div className="budget-filters" role="group" aria-label="Filtrera utgifter">
            <div className="budget-field">
              <label htmlFor="budget-filter-name">Namn</label>
              <input
                id="budget-filter-name"
                type="search"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                placeholder="Sök namn"
              />
            </div>
            <div className="budget-field">
              <label htmlFor="budget-filter-category">Kategori</label>
              <select
                id="budget-filter-category"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">Alla kategorier</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="budget-field">
              <label htmlFor="budget-filter-date">Datum</label>
              <input
                id="budget-filter-date"
                type="text"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                placeholder="Till exempel 2026-12"
              />
            </div>
            {filtersOn ? (
              <button
                type="button"
                className="budget-btn budget-btn--ghost budget-btn--small budget-clear-filters"
                onClick={clearFilters}
              >
                Rensa filter
              </button>
            ) : null}
          </div>

          <p className="budget-total" aria-live="polite">
            {statusText}
          </p>

          {expenses.length === 0 ? (
            <div className="budget-empty">
              <p className="budget-empty__title">Inga utgifter än</p>
              <p className="budget-hint">
                Lägg till din första utgift i formuläret ovan, eller ladda
                syntetiska exempeldata.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="budget-empty">
              <p className="budget-empty__title">Inga träffar</p>
              <p className="budget-hint">
                Prova att ändra eller rensa filtren. Dina utgifter finns kvar.
              </p>
            </div>
          ) : (
            <div className="budget-table-wrap">
              <table className="budget-table">
                <caption className="budget-sr-only">
                  Utgifter sorterade med nyaste datum först
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Namn</th>
                    <th scope="col">Datum</th>
                    <th scope="col">Kategori</th>
                    <th scope="col" className="budget-num">
                      Belopp
                    </th>
                    <th scope="col" className="budget-num">
                      Åtgärd
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td>{item.name}</td>
                      <td>{item.date}</td>
                      <td>{item.category}</td>
                      <td className="budget-num">{formatMoney(item.amount, currency)}</td>
                      <td className="budget-num">
                        <button
                          type="button"
                          className="budget-btn budget-btn--danger budget-btn--small"
                          aria-label={`Ta bort ${item.name}`}
                          onClick={() => removeExpense(item.id, item.name)}
                        >
                          Ta bort
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="budget-card budget-card--storage" aria-labelledby="budget-storage-title">
        <h2 id="budget-storage-title" className="budget-card__title">
          Lokal lagring och rensning
        </h2>
        <p className="budget-storage-copy">
          Demon sparar bara i den här webbläsaren (localStorage) under nyckeln{" "}
          <code>{STORAGE_KEY}</code>. Inget skickas till servern. Rensa när du
          vill – knappen tar bort alla utgifter, budget, sparmål och valuta från
          den här webbläsaren.
        </p>
        <button type="button" className="budget-btn budget-btn--danger" onClick={clearAll}>
          Rensa all sparad data
        </button>
      </section>

      <p className="budget-status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
