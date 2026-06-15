"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { chatActions } from "@/store";
import { sendChat } from "@/lib/api";

export default function ChatInterface() {
  const dispatch = useAppDispatch();
  const { messages, isLoading, sessionId, selectedDocIds } = useAppSelector(
    (s) => s.chat,
  );

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Naya message aaye toh neeche scroll karo
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const q = input.trim();

    if (!q || isLoading) return;

    setInput("");

    dispatch(
      chatActions.addMessage({
        role: "user",
        content: q,
      }),
    );

    dispatch(chatActions.setLoading(true));

    try {
      const response = await sendChat(q, sessionId, selectedDocIds);

      console.log("FULL Response:", response); // ← ye dekh lo
      console.log("Answer field:", response.answer);

      dispatch(
        chatActions.addMessage({
          role: "assistant",
          content: response.answer,
        }),
      );
    } catch (error) {
      dispatch(
        chatActions.addMessage({
          role: "assistant",
          content: "Error: n8n se response nahi mila.",
        }),
      );
    } finally {
      dispatch(chatActions.setLoading(false));
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* ── HEADER ── */}
      <div
        style={{
          padding: "14px 22px",
          borderBottom: "1px solid #2a3147",
          flexShrink: 0,
        }}
      >
        <h1 style={{ fontSize: 15, fontWeight: 600, color: "#e8eaf0" }}>
          Chat
        </h1>
        <p style={{ fontSize: 11, color: "#4a5270", marginTop: 1 }}>
          n8n webhook · Pinecone RAG · GPT-4o
        </p>
      </div>

      {/* ── MESSAGES AREA ── */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* Koi message nahi — empty state */}
        {messages.length === 0 && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "60px 20px",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: "#1e1f3a",
                border: "1px solid #6366f1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Sparkles size={22} color="#6366f1" />
            </div>
            <h2
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#e8eaf0",
                marginBottom: 8,
              }}
            >
              Documents se baat karein
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "#8892aa",
                maxWidth: 340,
                lineHeight: 1.6,
              }}
            >
              Pehle documents upload karein, phir yahan sawaal karein. n8n
              Pinecone se real data dhoond kar jawab dega.
            </p>

            {/* Suggestion buttons */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 24,
                justifyContent: "center",
              }}
            >
              {[
                "Invoice delay kyun hua Q4 mein?",
                "Konse projects React use karte hain?",
                "HR policy 2024 summary do",
                "Sales report summarize karo",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  style={{
                    padding: "7px 14px",
                    background: "#1a1f2e",
                    border: "1px solid #2a3147",
                    borderRadius: 20,
                    color: "#8892aa",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages list */}
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              gap: 8,
              alignItems: "flex-start",
            }}
          >
            {/* AI avatar */}
            {msg.role === "assistant" && (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "#6366f1",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Sparkles size={14} color="#fff" />
              </div>
            )}

            {/* Bubble */}
            <div
              style={{
                maxWidth: "70%",
                padding: "10px 14px",
                borderRadius:
                  msg.role === "user"
                    ? "12px 4px 12px 12px"
                    : "4px 12px 12px 12px",
                background: msg.role === "user" ? "#6366f1" : "#1a1f2e",
                border: msg.role === "user" ? "none" : "1px solid #2a3147",
                color: "#e8eaf0",
                fontSize: 13,
                lineHeight: 1.65,
              }}
            >
              {msg.content}
            </div>

            {/* User avatar */}
            {msg.role === "user" && (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "#1d9e75",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#fff",
                }}
              >
                You
              </div>
            )}
          </div>
        ))}

        {/* Loading dots */}
        {isLoading && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: "#6366f1",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={14} color="#fff" />
            </div>
            <div
              style={{
                padding: "12px 16px",
                background: "#1a1f2e",
                border: "1px solid #2a3147",
                borderRadius: "4px 12px 12px 12px",
                display: "flex",
                gap: 5,
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="typing-dot"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#4a5270",
                    animationDelay: `${i * 0.15}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── INPUT BOX ── */}
      <div
        style={{
          padding: "14px 22px",
          borderTop: "1px solid #2a3147",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            background: "#1a1f2e",
            border: "1px solid #2a3147",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={3}
            placeholder="Sawaal karein apne documents se..."
            style={{
              width: "100%",
              padding: "12px 16px",
              background: "transparent",
              border: "none",
              color: "#e8eaf0",
              fontSize: 13,
              lineHeight: 1.6,
              resize: "none",
            }}
          />
          {/* Input footer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "7px 12px",
              borderTop: "1px solid #2a3147",
            }}
          >
            <span style={{ fontSize: 10, color: "#4a5270" }}>
              Enter = send &nbsp;·&nbsp; Shift+Enter = new line
            </span>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              style={{
                padding: "6px 18px",
                borderRadius: 7,
                border: "none",
                background: !input.trim() || isLoading ? "#2a3147" : "#6366f1",
                color: "#fff",
                fontSize: 12,
                fontWeight: 500,
                cursor: !input.trim() || isLoading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Send size={13} /> Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
