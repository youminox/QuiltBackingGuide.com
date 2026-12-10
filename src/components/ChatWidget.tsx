"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  suggested_options?: string[];
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState("anon");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! Ask me how many yards of 108-inch wide backing or 44-inch cotton your quilt needs, whether horizontal or vertical seams save more money, or which rotary cutters, rulers, and mats fit your project.",
      suggested_options: [
        "How much backing for a 90x108 queen quilt with 4-inch longarm overage?",
        "Is 108-inch wide back cheaper than piecing 44-inch cotton?",
        "Should I use a 45mm or 60mm rotary cutter for wide quilt backing?",
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      let vid = localStorage.getItem("qbg_visitor_id");
      if (!vid) {
        vid = `qbg_${Math.random().toString(36).slice(2, 11)}`;
        localStorage.setItem("qbg_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // Ignore storage errors
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((data) => {
        if (data?.config) {
          if (data.config.is_enabled === false) setEnabled(false);
          if (data.config.welcome_message) {
            setMessages((prev) =>
              prev.length === 1
                ? [{ ...prev[0], content: data.config.welcome_message }]
                : prev
            );
          }
        }
      })
      .catch(() => {});

    const onOpenEvent = (e: Event) => {
      setOpen(true);
      const custom = e as CustomEvent<{ prompt?: string }>;
      if (custom.detail?.prompt) {
        setInput(custom.detail.prompt);
      }
    };

    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (!enabled) return null;

  async function sendMessage(textOverride?: string) {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: typeof window !== "undefined" ? window.location.href : "",
          message: text,
        }),
      });
      const data = await res.json();
      if (data?.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data?.reply ||
            "Use the interactive Quilt Backing Calculator at the top of QuiltBackingGuide.com to compare 108-inch wide backing against 44-inch pieced cotton.",
          suggested_options: Array.isArray(data?.suggested_options)
            ? data.suggested_options
            : undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Connection interrupted. Please try again or enter your quilt dimensions directly in the calculator above.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Quilt Backing AI Chat"
          className="flex items-center gap-2 rounded-full bg-[#182232] px-5 py-3.5 text-sm font-semibold text-white shadow-xl transition-transform hover:scale-105 hover:bg-[#c85a32]"
        >
          <span aria-hidden="true">🧵</span>
          <span>Ask Quilting AI</span>
        </button>
      ) : (
        <div className="flex h-[510px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#e4dbcd] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#182232] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">QuiltBackingGuide AI</p>
              <p className="text-[11px] text-[#cbd5e1]">
                Yardage, Seam Layout &amp; Tool Advisor
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-md px-2 py-1 text-xs font-semibold text-[#cbd5e1] hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#faf7f2] p-4 text-sm"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#182232] text-white"
                      : "border border-[#e4dbcd] bg-white text-[#182232]"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "assistant" &&
                  m.suggested_options &&
                  idx === messages.length - 1 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.suggested_options.map((opt, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => sendMessage(opt)}
                          className="rounded-full border border-[#d6c9b4] bg-white px-2.5 py-1 text-left text-[11px] font-medium text-[#182232] hover:border-[#c85a32] hover:text-[#c85a32]"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-2xl border border-[#e4dbcd] bg-white px-3.5 py-2 text-xs text-[#435066]">
                Calculating backing math...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#e4dbcd] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about quilt size, overage, or tools..."
              className="flex-1 rounded-lg border border-[#e4dbcd] bg-[#faf7f2] px-3 py-2 text-xs text-[#182232] focus:border-[#c85a32] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-lg bg-[#c85a32] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 hover:bg-[#a54623]"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
