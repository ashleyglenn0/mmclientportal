import { useEffect, useRef, useState } from "react";
import {
  collection, addDoc, onSnapshot, query,
  orderBy, serverTimestamp, where, getDocs,
} from "firebase/firestore";
import { db } from "../firebase";
import { theme } from "../theme";
import { Spinner } from "../components/UI";

export default function Messages({ clientRecord, user }) {
  const [messages,  setMessages]  = useState([]);
  const [convId,    setConvId]    = useState(null);
  const [text,      setText]      = useState("");
  const [loading,   setLoading]   = useState(true);
  const [sending,   setSending]   = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!clientRecord?.id) return;
    initConversation();
  }, [clientRecord?.id]);

  const initConversation = async () => {
    // Find existing client conversation for this pipeline record
    const snap = await getDocs(query(
      collection(db, "chat_conversations"),
      where("client_id", "==", clientRecord.id),
      where("type", "==", "client")
    ));
    if (!snap.empty) {
      const cid = snap.docs[0].id;
      setConvId(cid);
      subscribeToMessages(cid);
    } else {
      // Create conversation
      const ref = await addDoc(collection(db, "chat_conversations"), {
        type:         "client",
        client_id:    clientRecord.id,
        client_name:  clientRecord.org_name || clientRecord.event_name || "Client",
        created_at:   new Date().toISOString(),
        last_message: "",
        last_at:      new Date().toISOString(),
      });
      setConvId(ref.id);
      subscribeToMessages(ref.id);
    }
    setLoading(false);
  };

  const subscribeToMessages = (cid) => {
    const q = query(collection(db, "chat_conversations", cid, "messages"), orderBy("created_at", "asc"));
    return onSnapshot(q, snap => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    });
  };

  const send = async () => {
    if (!text.trim() || !convId || sending) return;
    setSending(true);
    const msg = text.trim();
    setText("");
    await addDoc(collection(db, "chat_conversations", convId, "messages"), {
      text:       msg,
      sender:     user.email,
      sender_name: clientRecord.contact_name || clientRecord.org_name || user.email,
      side:       "client",
      created_at: serverTimestamp(),
    });
    setSending(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const formatTime = (ts) => {
    if (!ts) return "";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Spinner size={32} />
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>

      {/* Header */}
      <div style={{ padding: "20px 28px", borderBottom: `1px solid ${theme.border}`, background: theme.surface, flexShrink: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Messages</div>
        <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>Direct line to your M&M team</div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px", background: theme.background }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 60, color: theme.textMuted, fontSize: 13 }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>💬</div>
            Send a message to start the conversation with your M&M team.
          </div>
        )}
        {messages.map((msg, i) => {
          const isClient = msg.side === "client";
          const showSender = i === 0 || messages[i - 1]?.side !== msg.side;
          return (
            <div key={msg.id} style={{ marginBottom: 8, display: "flex", flexDirection: "column", alignItems: isClient ? "flex-end" : "flex-start" }}>
              {showSender && (
                <div style={{ fontSize: 10, color: theme.textMuted, marginBottom: 3, marginLeft: isClient ? 0 : 4, marginRight: isClient ? 4 : 0 }}>
                  {isClient ? "You" : msg.sender_name || "M&M Team"}
                </div>
              )}
              <div style={{
                maxWidth: "70%", padding: "10px 14px", borderRadius: isClient ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: isClient ? theme.primary : theme.surface,
                color: isClient ? "#fff" : theme.text,
                border: isClient ? "none" : `1px solid ${theme.border}`,
                fontSize: 13, lineHeight: 1.5,
              }}>
                {msg.text}
              </div>
              <div style={{ fontSize: 10, color: theme.textMuted, marginTop: 2, marginLeft: isClient ? 0 : 4, marginRight: isClient ? 4 : 0 }}>
                {formatTime(msg.created_at)}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "14px 20px", background: theme.surface, borderTop: `1px solid ${theme.border}`, flexShrink: 0, display: "flex", gap: 10, alignItems: "flex-end" }}>
        <textarea
          value={text} onChange={e => setText(e.target.value)} onKeyDown={handleKey}
          placeholder="Message your M&M team… (Enter to send)"
          style={{
            flex: 1, padding: "10px 14px", borderRadius: 10, border: `1px solid ${theme.border}`,
            fontSize: 13, fontFamily: "'DM Sans', sans-serif", outline: "none",
            resize: "none", minHeight: 40, maxHeight: 120, color: theme.text, background: theme.background,
          }}
          rows={1}
        />
        <button onClick={send} disabled={!text.trim() || sending}
          style={{
            padding: "10px 18px", borderRadius: 10, border: "none",
            background: text.trim() ? theme.primary : theme.border,
            color: "#fff", fontWeight: 700, fontSize: 13, cursor: text.trim() ? "pointer" : "default",
            fontFamily: "'DM Sans', sans-serif", flexShrink: 0, transition: "background 0.15s ease",
          }}>
          Send
        </button>
      </div>
    </div>
  );
}
