import { useState, useEffect, ChangeEvent, FormEvent, useRef, createContext, useContext, useCallback, useReducer } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { useTransactions, useSummary, useBudgets, useUI, useUser } from "./hooks";
import { Transaction, TransactionType, TransactionCategory, NewTransaction, UpdateTransaction, Budget } from "./types";
import { formatCurrency, formatDate, getCategoryColor } from "./utils/helpers";
import FinanceAgent from "./components/FinanceAgent";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THEME CONTEXT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
type Theme = "dark" | "light";
const ThemeCtx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "dark", toggle: () => {} });
const useTheme = () => useContext(ThemeCtx);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TOAST SYSTEM
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
type ToastType = "success" | "error" | "info";
interface Toast { id: number; msg: string; type: ToastType }
const ToastCtx = createContext<{ show: (msg: string, type?: ToastType) => void }>({ show: () => {} });
const useToast = () => useContext(ToastCtx);

const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  let nextId = useRef(0);

  const show = useCallback((msg: string, type: ToastType = "success") => {
    const id = ++nextId.current;
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3200);
  }, []);

  const toastColors: Record<ToastType, { bg: string; border: string; icon: string }> = {
    success: { bg: "#052e16", border: "#22c55e", icon: "✓" },
    error:   { bg: "#2d0707", border: "#ef4444", icon: "✕" },
    info:    { bg: "#0c1a2e", border: "#3b82f6", icon: "i" },
  };

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div style={{ position: "fixed", bottom: 24, right: 90, display: "flex", flexDirection: "column", gap: 10, zIndex: 9999, pointerEvents: "none" }}>
        {toasts.map(t => {
          const c = toastColors[t.type];
          return (
            <div key={t.id} style={{
              display: "flex", alignItems: "center", gap: 10,
              background: c.bg, border: `1px solid ${c.border}`,
              borderRadius: 10, padding: "12px 16px", minWidth: 260, maxWidth: 340,
              boxShadow: `0 4px 20px ${c.border}33`,
              animation: "slideIn 0.25s ease",
              pointerEvents: "all",
            }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: c.border, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{c.icon}</div>
              <span style={{ fontSize: 13, color: "#f1f5f9", fontWeight: 500 }}>{t.msg}</span>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(40px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </ToastCtx.Provider>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CONFIRM DIALOG
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface ConfirmProps { title: string; message: string; onConfirm: () => void; onCancel: () => void }
const ConfirmDialog = ({ title, message, onConfirm, onCancel }: ConfirmProps) => {
  const { theme } = useTheme();
  const d = theme === "dark";
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" }}>
      <div style={{ background: d ? "#1e293b" : "#fff", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 16, padding: 28, width: 360, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "#ef444422", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth={2} strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" /></svg>
        </div>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: d ? "#f1f5f9" : "#0f172a", margin: "0 0 8px", textAlign: "center" }}>{title}</h3>
        <p style={{ fontSize: 13, color: d ? "#94a3b8" : "#64748b", margin: "0 0 24px", textAlign: "center", lineHeight: 1.5 }}>{message}</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, background: "transparent", color: d ? "#94a3b8" : "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: "#ef4444", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Delete</button>
        </div>
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ICON
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const Icon = ({ path, size = 16 }: { path: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={path} />
  </svg>
);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// DONUT CHART
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface DonutSlice { value: number; color: string; label: string }
const DonutChart = ({ slices, size = 150, bg }: { slices: DonutSlice[]; size?: number; bg: string }) => {
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total === 0) return <div style={{ color: "#64748b", fontSize: 13, textAlign: "center", padding: 20 }}>No expense data</div>;
  const r = 52; const cx = size / 2; const cy = size / 2;
  let cumAngle = -Math.PI / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((slice, i) => {
        const angle = (slice.value / total) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(cumAngle); const y1 = cy + r * Math.sin(cumAngle);
        cumAngle += angle;
        const x2 = cx + r * Math.cos(cumAngle); const y2 = cy + r * Math.sin(cumAngle);
        return <path key={i} d={`M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${angle > Math.PI ? 1 : 0} 1 ${x2} ${y2}Z`} fill={slice.color} opacity={0.9} />;
      })}
      <circle cx={cx} cy={cy} r={34} fill={bg} />
    </svg>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BAR CHART
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface BarData { label: string; income: number; expense: number }
const BarChart = ({ data }: { data: BarData[] }) => {
  const max = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 88 }}>
            <div title={`Income: ${formatCurrency(d.income)}`} style={{ width: 11, background: "#22c55e", height: `${(d.income / max) * 88}px`, borderRadius: "3px 3px 0 0", transition: "height 0.5s ease", minHeight: d.income > 0 ? 3 : 0 }} />
            <div title={`Expense: ${formatCurrency(d.expense)}`} style={{ width: 11, background: "#ef4444", height: `${(d.expense / max) * 88}px`, borderRadius: "3px 3px 0 0", transition: "height 0.5s ease", minHeight: d.expense > 0 ? 3 : 0 }} />
          </div>
          <div style={{ fontSize: 10, color: "#64748b" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TRANSACTION MODAL (Add / Edit) with useReducer
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
interface TxFormState { title: string; amount: string; type: TransactionType; category: TransactionCategory; date: string; note: string }
const defaultForm = (): TxFormState => ({ title: "", amount: "", type: TransactionType.EXPENSE, category: TransactionCategory.FOOD, date: new Date().toISOString().split("T")[0], note: "" });

type FormAction =
  | { type: "UPDATE_FIELD"; field: string; value: string | TransactionType | TransactionCategory }
  | { type: "RESET"; payload: TxFormState };

const formReducer = (state: TxFormState, action: FormAction): TxFormState => {
  switch (action.type) {
    case "UPDATE_FIELD": return { ...state, [action.field]: action.value };
    case "RESET": return action.payload;
    default: return state;
  }
};

const TxModal = ({ onClose, editTx }: { onClose: () => void; editTx?: Transaction }) => {
  const { add, update, loading } = useTransactions();
  const toast = useToast();
  const { theme } = useTheme();
  const d = theme === "dark";

  const [form, dispatchForm] = useReducer(
    formReducer,
    editTx
      ? { title: editTx.title, amount: String(editTx.amount), type: editTx.type, category: editTx.category, date: editTx.date, note: editTx.note ?? "" }
      : defaultForm()
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    dispatchForm({ type: "UPDATE_FIELD", field: e.target.name, value: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount) return;
    const payload: NewTransaction = { title: form.title.trim(), amount: parseFloat(form.amount), type: form.type, category: form.category, date: form.date, note: form.note || undefined };
    if (editTx) {
      await update(editTx.id, payload as UpdateTransaction);
      toast.show("Transaction updated successfully", "success");
    } else {
      await add(payload);
      toast.show(`${form.type === TransactionType.INCOME ? "Income" : "Expense"} added successfully`, "success");
    }
    onClose();
  };

  const inp: React.CSSProperties = { width: "100%", background: d ? "#0f172a" : "#f8fafc", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 8, padding: "9px 12px", color: d ? "#f1f5f9" : "#0f172a", fontSize: 13, outline: "none", boxSizing: "border-box" };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div style={{ background: d ? "#1e293b" : "#fff", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 18, padding: 28, width: "90%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.35)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: d ? "#f1f5f9" : "#0f172a", margin: 0 }}>{editTx ? "Edit Transaction" : "New Transaction"}</h2>
          <button style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 20, lineHeight: 1 }} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          {/* Type toggle */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Type</label>
            <div style={{ display: "flex", gap: 8, background: d ? "#0f172a" : "#f1f5f9", borderRadius: 10, padding: 4 }}>
              {[TransactionType.INCOME, TransactionType.EXPENSE].map(t => (
                <button key={t} type="button"
                  style={{ flex: 1, padding: "8px", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s",
                    background: form.type === t ? (t === TransactionType.INCOME ? "#22c55e" : "#ef4444") : "transparent",
                    color: form.type === t ? "#fff" : "#64748b" }}
                  onClick={() => dispatchForm({ type: "UPDATE_FIELD", field: "type", value: t })}>
                  {t === TransactionType.INCOME ? "↑ Income" : "↓ Expense"}
                </button>
              ))}
            </div>
          </div>
          {([["Title", "title", "text"], ["Amount (₹)", "amount", "number"], ["Date", "date", "date"]] as const).map(([lbl, name, type]) => (
            <div key={name} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{lbl}</label>
              <input style={inp} name={name} type={type} value={(form as Record<string, string>)[name]} onChange={handleChange} required min={type === "number" ? "0" : undefined} step={type === "number" ? "0.01" : undefined} placeholder={lbl} />
            </div>
          ))}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Category</label>
            <select style={inp} name="category" value={form.category} onChange={handleChange}>
              {Object.values(TransactionCategory).map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 12, color: "#64748b", marginBottom: 5, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Note <span style={{ fontWeight: 400, textTransform: "none" }}>(optional)</span></label>
            <textarea style={{ ...inp, height: 68, resize: "vertical" }} name="note" value={form.note} onChange={handleChange} placeholder="Add a note..." />
          </div>
          <button type="submit" disabled={loading} style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", background: form.type === TransactionType.INCOME ? "#22c55e" : "#3b82f6", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: loading ? 0.7 : 1, transition: "opacity 0.2s" }}>
            {loading ? "Saving..." : editTx ? "Save Changes" : `Add ${form.type === TransactionType.INCOME ? "Income" : "Expense"}`}
          </button>
        </form>
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SUMMARY CARDS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const SummaryCards = () => {
  const s = useSummary();
  const { theme } = useTheme();
  const d = theme === "dark";
  const cards = [
    { label: "Total Income",   value: formatCurrency(s.totalIncome),          color: "#22c55e", icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
    { label: "Total Expenses", value: formatCurrency(s.totalExpense),          color: "#ef4444", icon: "M5 12h14M12 5l7 7-7 7" },
    { label: "Net Savings",    value: formatCurrency(s.savings),                color: s.savings >= 0 ? "#3b82f6" : "#f97316", icon: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" },
    { label: "Savings Rate",   value: `${s.savingsRate.toFixed(1)}%`,          color: "#a855f7", icon: "M22 12h-4l-3 9L9 3l-3 9H2" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 14, marginBottom: 24 }}>
      {cards.map(({ label, value, color, icon }) => (
        <div key={label} style={{ background: d ? "#1e293b" : "#fff", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 14, padding: "16px 18px", borderTop: `3px solid ${color}`, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
            <Icon path={icon} size={17} />
          </div>
          <div>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 17, fontWeight: 700, color }}>{value}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ANALYTICS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const AnalyticsView = () => {
  const { allTransactions } = useTransactions();
  const { theme } = useTheme();
  const d = theme === "dark";
  const cardBg = d ? "#1e293b" : "#fff";
  const cardBorder = d ? "#334155" : "#e2e8f0";
  const donutBg = d ? "#1e293b" : "#fff";

  const expenseByCategory = Object.values(TransactionCategory).map(cat => ({
    label: cat, color: getCategoryColor(cat),
    value: allTransactions.filter(t => t.type === TransactionType.EXPENSE && t.category === cat).reduce((s, t) => s + t.amount, 0),
  })).filter(x => x.value > 0);

  const barData: BarData[] = Array.from({ length: 6 }, (_, i) => {
    const dt = new Date(); dt.setMonth(dt.getMonth() - (5 - i));
    const month = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    const mtx = allTransactions.filter(t => t.date.startsWith(month));
    return {
      label: dt.toLocaleString("default", { month: "short" }),
      income:  mtx.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0),
      expense: mtx.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0),
    };
  });

  const top5 = [...allTransactions].filter(t => t.type === TransactionType.EXPENSE).sort((a, b) => b.amount - a.amount).slice(0, 5);
  const totalExpense = expenseByCategory.reduce((s, x) => s + x.value, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 14, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#64748b", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.05em" }}>Expense Breakdown</div>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <DonutChart slices={expenseByCategory} size={140} bg={donutBg} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
              {expenseByCategory.slice(0, 6).map(s => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: d ? "#94a3b8" : "#64748b", flex: 1 }}>{s.label}</span>
                  <span style={{ fontSize: 11, color: d ? "#f1f5f9" : "#0f172a", fontWeight: 600 }}>{totalExpense > 0 ? ((s.value / totalExpense) * 100).toFixed(0) : 0}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 14, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#64748b", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.05em" }}>6-Month Trend</div>
          <BarChart data={barData} />
          <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 10 }}>
            {[["#22c55e", "Income"], ["#ef4444", "Expense"]].map(([color, label]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 10, height: 10, background: color, borderRadius: 2 }} />
                <span style={{ fontSize: 11, color: "#64748b" }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 14, padding: "18px 20px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#64748b", marginBottom: 14, textTransform: "uppercase", letterSpacing: "0.05em" }}>Top 5 Expenses</div>
        {top5.length === 0
          ? <div style={{ color: "#64748b", fontSize: 13 }}>No expenses recorded yet.</div>
          : top5.map((tx, i) => (
            <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < top5.length - 1 ? `1px solid ${cardBorder}` : "none" }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: `${getCategoryColor(tx.category)}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: getCategoryColor(tx.category), flexShrink: 0 }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a" }}>{tx.title}</div>
                <div style={{ fontSize: 11, color: "#64748b" }}>{tx.category} · {formatDate(tx.date)}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#ef4444" }}>-{formatCurrency(tx.amount)}</div>
            </div>
          ))}
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// TRANSACTION LIST
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const TransactionList = () => {
  const { transactions, loading, remove, applyFilters, filters } = useTransactions();
  const { openModal } = useUI();
  const toast = useToast();
  const { theme } = useTheme();
  const d = theme === "dark";
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmTitle, setConfirmTitle] = useState("");

  const cardBg = d ? "#1e293b" : "#fff";
  const cardBorder = d ? "#334155" : "#e2e8f0";
  const inp: React.CSSProperties = { background: d ? "#0f172a" : "#f8fafc", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 8, padding: "8px 11px", color: d ? "#f1f5f9" : "#0f172a", fontSize: 13, outline: "none" };

  const handleDeleteClick = (tx: Transaction) => {
    setConfirmId(tx.id);
    setConfirmTitle(tx.title);
  };

  const handleConfirmDelete = async () => {
    if (!confirmId) return;
    await remove(confirmId);
    toast.show(`"${confirmTitle}" deleted`, "error");
    setConfirmId(null);
  };

  const exportCSV = () => {
    const header = "Title,Amount,Type,Category,Date,Note";
    const rows = transactions.map(t => `"${t.title}",${t.amount},${t.type},${t.category},${t.date},"${t.note ?? ""}"`);
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "transactions.csv"; a.click();
    toast.show("Exported to CSV", "info");
  };

  if (loading) return <div style={{ color: "#64748b", padding: 40, textAlign: "center" }}>Loading transactions...</div>;

  return (
    <div>
      {editTx && <TxModal onClose={() => setEditTx(null)} editTx={editTx} />}
      {confirmId && (
        <ConfirmDialog
          title="Delete Transaction"
          message={`Are you sure you want to delete "${confirmTitle}"? This action cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a", margin: 0 }}>
          Transactions <span style={{ fontSize: 13, fontWeight: 400, color: "#64748b" }}>({transactions.length})</span>
        </h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={exportCSV} style={{ display: "flex", alignItems: "center", gap: 5, background: "transparent", color: "#64748b", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, padding: "7px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
            <Icon path="M4 16v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1M16 12l-4 4-4-4M12 12V4" size={13} /> Export CSV
          </button>
          <button onClick={() => openModal("add-transaction")} style={{ background: "#3b82f6", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
            + Add Transaction
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <input style={{ ...inp, flex: 1, minWidth: 160 }} placeholder="🔍 Search transactions..." value={filters.search ?? ""} onChange={(e: ChangeEvent<HTMLInputElement>) => applyFilters({ ...filters, search: e.target.value })} />
        <select style={inp} value={filters.type ?? ""} onChange={(e: ChangeEvent<HTMLSelectElement>) => applyFilters({ ...filters, type: (e.target.value as TransactionType) || undefined })}>
          <option value="">All Types</option>
          <option value={TransactionType.INCOME}>Income</option>
          <option value={TransactionType.EXPENSE}>Expense</option>
        </select>
        <select style={inp} value={filters.category ?? ""} onChange={(e: ChangeEvent<HTMLSelectElement>) => applyFilters({ ...filters, category: (e.target.value as TransactionCategory) || undefined })}>
          <option value="">All Categories</option>
          <option value={TransactionType.INCOME}>Income</option>
          {Object.values(TransactionCategory).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {transactions.length === 0
          ? <div style={{ color: "#64748b", padding: 40, textAlign: "center", background: cardBg, borderRadius: 12, border: `1px solid ${cardBorder}` }}>No transactions found</div>
          : transactions.map((tx: Transaction) => (
            <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: cardBg, borderRadius: 10, border: `1px solid ${cardBorder}`, borderLeft: `3px solid ${getCategoryColor(tx.category)}`, transition: "background 0.15s" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tx.title}</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  <span style={{ display: "inline-block", padding: "1px 6px", background: `${getCategoryColor(tx.category)}18`, borderRadius: 4, color: getCategoryColor(tx.category), fontSize: 11, fontWeight: 500, marginRight: 6 }}>{tx.category}</span>
                  {formatDate(tx.date)}{tx.note && ` · ${tx.note}`}
                </div>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: tx.type === TransactionType.INCOME ? "#22c55e" : "#ef4444", minWidth: 100, textAlign: "right", flexShrink: 0 }}>
                {tx.type === TransactionType.INCOME ? "+" : "-"}{formatCurrency(tx.amount)}
              </div>
              <button title="Edit" onClick={() => setEditTx(tx)} style={{ background: "none", border: "none", cursor: "pointer", color: "#3b82f6", padding: "5px", borderRadius: 6, opacity: 0.8 }}>
                <Icon path="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" size={14} />
              </button>
              <button title="Delete" onClick={() => handleDeleteClick(tx)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: "5px", borderRadius: 6, opacity: 0.8 }}>
                <Icon path="M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M8 6V4h8v2" size={14} />
              </button>
            </div>
          ))}
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BUDGET VIEW
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const BudgetView = () => {
  const { budgets, loading } = useBudgets();
  const { theme } = useTheme();
  const d = theme === "dark";
  if (loading) return <div style={{ color: "#64748b", padding: 40, textAlign: "center" }}>Loading budgets...</div>;
  return (
    <div>
      <h2 style={{ fontSize: 17, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a", margin: "0 0 16px" }}>Budget Tracker</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {budgets.map((b: Budget) => {
          const pct = Math.min((b.spent / b.limit) * 100, 100);
          const color = pct >= 90 ? "#ef4444" : pct >= 70 ? "#f97316" : "#22c55e";
          return (
            <div key={b.id} style={{ background: d ? "#1e293b" : "#fff", border: `1px solid ${d ? "#334155" : "#e2e8f0"}`, borderRadius: 14, padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: "50%", background: getCategoryColor(b.category) }} />
                  <span style={{ fontSize: 14, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a" }}>{b.category}</span>
                </div>
                <span style={{ color, fontSize: 13, fontWeight: 600 }}>{formatCurrency(b.spent)} / {formatCurrency(b.limit)}</span>
              </div>
              <div style={{ height: 8, background: d ? "#334155" : "#e2e8f0", borderRadius: 999, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 999, transition: "width 0.6s ease" }} />
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>
                {pct.toFixed(0)}% used ·{" "}
                <span style={{ color: pct >= 90 ? "#ef4444" : "#22c55e", fontWeight: 500 }}>{formatCurrency(b.limit - b.spent)} remaining</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// THEME TOGGLE BUTTON
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ThemeToggle = () => {
  const { theme, toggle } = useTheme();
  const d = theme === "dark";
  return (
    <button onClick={toggle} title={`Switch to ${d ? "light" : "dark"} mode`}
      style={{ display: "flex", alignItems: "center", gap: 8, background: d ? "#1e293b" : "#e2e8f0", border: "none", borderRadius: 20, padding: "6px 14px 6px 10px", cursor: "pointer", color: d ? "#94a3b8" : "#64748b", fontSize: 12, fontWeight: 500, transition: "all 0.2s" }}>
      {d
        ? <><Icon path="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" size={14} />Light</>
        : <><Icon path="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" size={14} />Dark</>}
    </button>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// APP INNER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
type Tab = "dashboard" | "transactions" | "analytics" | "budgets";

const AppInner = () => {
  const { fetch: fetchTx } = useTransactions();
  const { fetch: fetchBudgets } = useBudgets();
  const { fetch: fetchUser, profile } = useUser();
  const { activeModal, closeModal } = useUI();
  const { theme } = useTheme();
  const [tab, setTab] = useState<Tab>("dashboard");
  const didFetch = useRef(false);
  const d = theme === "dark";

  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    fetchTx(); fetchBudgets(); fetchUser();
  }, [fetchTx, fetchBudgets, fetchUser]);

  const displayName = profile?.name ?? "Loading...";
  const displayEmail = profile?.email
    ? profile.email.length > 21 ? profile.email.slice(0, 19) + "…" : profile.email
    : "";

  const navItems: { key: Tab; label: string; icon: string }[] = [
    { key: "dashboard",    label: "Dashboard",    icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
    { key: "transactions", label: "Transactions", icon: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" },
    { key: "analytics",   label: "Analytics",    icon: "M18 20V10M12 20V4M6 20v-6" },
    { key: "budgets",     label: "Budgets",      icon: "M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
  ];

  const pageTitle: Record<Tab, string> = { dashboard: "Dashboard", transactions: "Transactions", analytics: "Analytics", budgets: "Budget Tracker" };

  const bg = d ? "#0f172a" : "#f1f5f9";
  const sidebarBg = d ? "#0c1322" : "#fff";
  const sidebarBorder = d ? "#1e293b" : "#e2e8f0";
  const topbarBg = d ? "#0c1322" : "#fff";

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", background: bg }}>
      {/* Sidebar */}
      <aside style={{ width: 210, minHeight: "100vh", background: sidebarBg, borderRight: `1px solid ${sidebarBorder}`, padding: "20px 12px", display: "flex", flexDirection: "column", gap: 18, flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 6 }}>
          <span style={{ fontSize: 20 }}>💰</span>
          <span style={{ fontSize: 18, fontWeight: 700, color: d ? "#f1f5f9" : "#0f172a", letterSpacing: "-0.5px" }}>FinTrack</span>
        </div>

        {/* User card */}
        <div style={{ background: d ? "#1e293b" : "#f1f5f9", borderRadius: 10, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
            {displayName[0]?.toUpperCase()}
          </div>
          <div style={{ overflow: "hidden", minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: d ? "#f1f5f9" : "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{displayName}</div>
            <div style={{ fontSize: 11, color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{displayEmail}</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {navItems.map(({ key, label, icon }) => (
            <button key={key} onClick={() => setTab(key)}
              style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 12px", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500, textAlign: "left", transition: "all 0.15s",
                background: tab === key ? (d ? "#1e40af33" : "#dbeafe") : "transparent",
                color: tab === key ? "#3b82f6" : (d ? "#94a3b8" : "#64748b") }}>
              <Icon path={icon} size={15} />{label}
            </button>
          ))}
        </nav>

        {/* Month + Theme toggle pinned to bottom */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          <ThemeToggle />
          <div style={{ padding: "7px 12px", background: d ? "#1e293b" : "#f1f5f9", borderRadius: 8, fontSize: 12, color: "#64748b", textAlign: "center", fontWeight: 500 }}>
            {new Date().toLocaleString("default", { month: "long" })} {new Date().getFullYear()}
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "15px 26px", borderBottom: `1px solid ${sidebarBorder}`, background: topbarBg, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: d ? "#f1f5f9" : "#0f172a", margin: 0 }}>{pageTitle[tab]}</h1>
        </div>
        <div style={{ padding: 24, flex: 1, overflowY: "auto" }}>
          {tab === "dashboard"    && <><SummaryCards /><TransactionList /></>}
          {tab === "transactions" && <TransactionList />}
          {tab === "analytics"   && <AnalyticsView />}
          {tab === "budgets"     && <BudgetView />}
        </div>
      </main>

      {activeModal === "add-transaction" && <TxModal onClose={closeModal} />}
    </div>
  );
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ROOT
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ThemedApp = () => {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("fintrack_theme") as Theme) ?? "dark");
  const toggle = useCallback(() => {
    setTheme(p => {
      const next = p === "dark" ? "light" : "dark";
      localStorage.setItem("fintrack_theme", next);
      return next;
    });
  }, []);
  return (
    <ThemeCtx.Provider value={{ theme, toggle }}>
      <ToastProvider>
        <AppInner />
        {/* FinanceAgent receives theme from ThemeCtx so it stays in sync with the toggle */}
        <FinanceAgent theme={theme} />
      </ToastProvider>
    </ThemeCtx.Provider>
  );
};

export default function App() {
  return <Provider store={store}><ThemedApp /></Provider>;
}