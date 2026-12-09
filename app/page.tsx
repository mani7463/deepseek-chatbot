"use client";

import { FormEvent, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = query.trim();
    if (!apiKey.trim() || !prompt || busy) return;

    const updated: Message[] = [...messages, { role: "user", content: prompt }];
    setMessages(updated);
    setQuery("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ apiKey: apiKey.trim(), messages: updated }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request failed.");
      setMessages([...updated, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The request failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar"><span className="mark">D</span><span>DeepSeek Chat</span><span className="badge">Bring your own key</span></header>
      <section className="panel">
        <div className="intro">
          <p className="eyebrow">YOUR AI CHAT</p>
          <h1>What would you like to explore?</h1>
          <p className="subtext">Add your DeepSeek API key, then send a message to start chatting.</p>
        </div>

        <label className="label" htmlFor="api-key">DeepSeek API key</label>
        <input id="api-key" className="key-input" type="password" autoComplete="off" placeholder="sk-..." value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
        <p className="privacy">Your key is used to make your requests and is not saved by this app.</p>

        <div className="conversation" aria-live="polite">
          {messages.length === 0 && <div className="empty">Your conversation will appear here.</div>}
          {messages.map((message, index) => (
            <article className={`message ${message.role}`} key={`${index}-${message.role}`}>
              <div className="role">{message.role === "user" ? "You" : "DeepSeek"}</div>
              <div className="content">{message.content}</div>
            </article>
          ))}
          {busy && <article className="message assistant"><div className="role">DeepSeek</div><div className="content muted">Thinking…</div></article>}
          <div />
        </div>
        {error && <p className="error" role="alert">{error}</p>}

        <form className="composer" onSubmit={sendMessage}>
          <textarea aria-label="Your message" placeholder="Ask anything…" value={query} onChange={(e) => setQuery(e.target.value)} rows={2} />
          <button type="submit" disabled={!apiKey.trim() || !query.trim() || busy}>{busy ? "Sending…" : "Send"}<span aria-hidden="true"> ↗</span></button>
        </form>
        <button className="clear" type="button" onClick={() => { setMessages([]); setError(""); }} disabled={busy}>Clear conversation</button>
      </section>
      <footer>Powered by DeepSeek · Your API usage is billed by DeepSeek.</footer>
    </main>
  );
}
