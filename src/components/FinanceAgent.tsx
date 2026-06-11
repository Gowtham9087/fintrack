import { useState, useRef, useEffect, useCallback } from "react";
import { useAppSelector } from "../hooks";
import { TransactionType } from "../types";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FinanceAgentProps {
  theme: "dark" | "light";
}

// ─── Local Mock AI Logic ──────────────────────────────────────────────────────
function getMockAIResponse(transactions: any[], userQuestion: string): string {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lowerQuestion = userQuestion.toLowerCase();

  const monthly = transactions.filter((t: any) => t.date.startsWith(currentMonth));
  const totalIncome = monthly
    .filter((t: any) => t.type === TransactionType.INCOME)
    .reduce((s: number, t: any) => s + t.amount, 0);
  const totalExpense = monthly
    .filter((t: any) => t.type === TransactionType.EXPENSE)
    .reduce((s: number, t: any) => s + t.amount, 0);

  const byCategory: Record<string, number> = {};
  monthly
    .filter((t: any) => t.type === TransactionType.EXPENSE)
    .forEach((t: any) => {
      byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount;
    });

  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const savings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : "0";

  // Keyword Matching Logic
  if (lowerQuestion.includes("spend") || lowerQuestion.includes("expense")) {
    let breakdown = Object.entries(byCategory)
      .map(([cat, amt]) => `• ${cat}: ₹${amt.toLocaleString("en-IN")}`)
      .join("\n");
    
    return `You have spent **₹${totalExpense.toLocaleString("en-IN")}** so far this month.\n\nHere is your category breakdown:\n${breakdown || "No expenses recorded yet."}`;
  }

  if (lowerQuestion.includes("savings") || lowerQuestion.includes("rate")) {
    return `Your total income this month is **₹${totalIncome.toLocaleString("en-IN")}** and expenses are **₹${totalExpense.toLocaleString("en-IN")}**.\n\nThis leaves you with **₹${savings.toLocaleString("en-IN")}** in net savings, resulting in a **${savingsRate}% savings rate**!`;
  }

  if (lowerQuestion.includes("category") || lowerQuestion.includes("most") || lowerQuestion.includes("highest")) {
    if (topCategory) {
      return `Your highest spending category this month is **${topCategory[0]}**, where you've spent a total of **₹${topCategory[1].toLocaleString("en-IN")}**.`;
    }
    return "You haven't recorded any expenses this month yet, so there is no top category!";
  }

  if (lowerQuestion.includes("hi") || lowerQuestion.includes("hello") || lowerQuestion.includes("hey")) {
    return "Hello! 👋 I'm your offline finance assistant. Ask me about your 'expenses', 'savings rate', or 'highest category' to test your dashboard data!";
  }

  // Default fallback response
  return `I can help you with your dashboard data! Try asking:\n• "How much did I spend this month?"\n• "What's my savings rate?"\n• "Which category costs the most?"`;
}

// ─── Message Bubble ───────────────────────────────────────────────────────────
const Bubble = ({ msg, dark }: { msg: Message; dark: boolean }) => {
  const isUser = msg.role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 10 }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: "linear-gradient(135deg, #3b82f6, #6366f1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, marginRight: 8, flexShrink: 0, alignSelf: "flex-end",
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: "78%",
        padding: "10px 13px",
        borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
        background: isUser ? "#3b82f6" : dark ? "#1e293b" : "#f1f5f9",
        color: isUser ? "#fff" : dark ? "#f1f5f9" : "#0f172a",
        fontSize: 13,
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
        border: !isUser ? `1px solid ${dark ? "#334155" : "#e2e8f0"}` : "none",
      }}>
        {msg.content}
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function FinanceAgent({ theme }: FinanceAgentProps) {
  const transactions = useAppSelector((s) => s.transactions.items);
  const dark = theme === "dark";

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! 👋 I'm your FinTrack assistant running locally. Ask me anything about your finances — like 'How much did I spend this month?' or 'What's my savings rate?'",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  // Modified send function to accept optional direct text
  const send = useCallback(async (overrideText?: string) => {
    const finalText = typeof overrideText === "string" ? overrideText.trim() : input.trim();
    
    if (!finalText || loading) return;

    const userMsg: Message = { role: "user", content: finalText };
    setMessages((prev) => [...prev, userMsg]);
    
    // Only clear the input field if the user actually typed in it
    if (typeof overrideText !== "string") {
      setInput("");
    }
    
    setLoading(true);

    // Simulate a brief natural thinking delay
    setTimeout(() => {
      const aiReply = getMockAIResponse(transactions, finalText);
      setMessages((prev) => [...prev, { role: "assistant", content: aiReply }]);
      setLoading(false);
    }, 600);

  }, [input, loading, transactions]);

  const suggestions = [
    "How much did I spend this month?",
    "What's my savings rate?",
    "Which category costs the most?",
  ];

  const bg = dark ? "#0f172a" : "#fff";
  const border = dark ? "#334155" : "#e2e8f0";
  const muted = dark ? "#94a3b8" : "#64748b";

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        title="AI Finance Assistant"
        style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 1000,
          width: 52, height: 52, borderRadius: "50%",
          background: "linear-gradient(135deg, #3b82f6, #6366f1)",
          border: "none", cursor: "pointer",
          boxShadow: "0 4px 20px rgba(59,130,246,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, transition: "transform 0.2s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        {open ? "✕" : "🤖"}
      </button>

      {/* Chat Panel */}
      {open && (
        <div style={{
          position: "fixed", bottom: 86, right: 24, zIndex: 999,
          width: 360, height: 500,
          background: bg, border: `1px solid ${border}`,
          borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column", overflow: "hidden",
          animation: "agentSlideUp 0.2s ease",
        }}>
          {/* Header */}
          <div style={{
            padding: "14px 16px", borderBottom: `1px solid ${border}`,
            display: "flex", alignItems: "center", gap: 10,
            background: "linear-gradient(135deg, #1d4ed8, #4f46e5)",
          }}>
            <div style={{ fontSize: 20 }}>🤖</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>FinTrack AI</div>
              <div style={{ fontSize: 11, color: "#bfdbfe" }}>Local Mode · No API key needed</div>
            </div>
          </div>

          {/* Messages */}
          <div className="hide-scrollbar" style={{ flex: 1, overflowY: "auto", padding: "14px 12px" }}>
            {messages.map((m, i) => <Bubble key={i} msg={m} dark={dark} />)}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingLeft: 36 }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{
                      width: 7, height: 7, borderRadius: "50%",
                      background: "#3b82f6", opacity: 0.6,
                      animation: `bounce 1s ${i * 0.15}s infinite`,
                    }} />
                  ))}
                </div>
                <span style={{ fontSize: 12, color: muted }}>Thinking...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions (Always visible now) */}
          <div style={{ padding: "0 12px 10px", display: "flex", flexWrap: "wrap", gap: 6 }}>
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                style={{
                  fontSize: 11, padding: "5px 10px", borderRadius: 20,
                  border: `1px solid ${border}`, background: "transparent",
                  color: muted, cursor: "pointer",
                }}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${border}`, display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask about your finances..."
              style={{
                flex: 1, border: `1px solid ${border}`, borderRadius: 10,
                padding: "9px 13px", fontSize: 13,
                background: dark ? "#1e293b" : "#f8fafc",
                color: dark ? "#f1f5f9" : "#0f172a", outline: "none",
              }}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{
                padding: "9px 14px", borderRadius: 10, border: "none",
                background: "#3b82f6", color: "#fff", fontSize: 13,
                fontWeight: 600, cursor: "pointer",
                opacity: loading || !input.trim() ? 0.5 : 1,
              }}
            >
              ↑
            </button>
          </div>
        </div>
      )}

      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes agentSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-5px); }
        }
      `}</style>
    </>
  );
}