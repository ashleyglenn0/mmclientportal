import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebase";
import { theme } from "../theme";
import { Card, Button } from "../components/UI";

const INPUT = {
  width: "100%", padding: "10px 12px", borderRadius: 8,
  border: `1px solid ${theme.border}`, fontSize: 13,
  fontFamily: "'DM Sans', sans-serif", outline: "none",
  color: theme.text, boxSizing: "border-box", background: "#fff",
};

export default function Feedback({ clientRecord, events }) {
  const [activeTab,   setActiveTab]   = useState("feedback");
  const [submitted,   setSubmitted]   = useState({ feedback: false, change: false });

  // Feedback form
  const [rating,   setRating]   = useState(0);
  const [hovered,  setHovered]  = useState(0);
  const [nps,      setNps]      = useState(null);
  const [message,  setMessage]  = useState("");
  const [savingFb, setSavingFb] = useState(false);

  // Change request form
  const [changeType, setChangeType] = useState("");
  const [changeDesc, setChangeDesc] = useState("");
  const [savingCr,   setSavingCr]   = useState(false);

  const eventOptions = events.map(e => e.event_nickname || e.name);

  const submitFeedback = async () => {
    if (!rating || !message.trim()) return;
    setSavingFb(true);
    await addDoc(collection(db, "feedback"), {
      client_id:    clientRecord.id,
      client_name:  clientRecord.org_name || clientRecord.event_name || "Client",
      org_name:     clientRecord.org_name || clientRecord.event_name,
      rating,
      nps_score:    nps,
      message:      message.trim(),
      status:       "pending",
      created_at:   new Date().toISOString(),
    });
    setSubmitted(p => ({ ...p, feedback: true }));
    setSavingFb(false);
  };

  const submitChangeRequest = async () => {
    if (!changeType || !changeDesc.trim()) return;
    setSavingCr(true);
    await addDoc(collection(db, "change_requests"), {
      client_id:     clientRecord.id,
      client_name:   clientRecord.org_name || clientRecord.event_name || "Client",
      org_name:      clientRecord.org_name || clientRecord.event_name,
      change_type:   changeType,
      description:   changeDesc.trim(),
      requested_by:  clientRecord.contact_name || clientRecord.org_name,
      status:        "pending",
      created_at:    new Date().toISOString(),
    });
    setSubmitted(p => ({ ...p, change: true }));
    setSavingCr(false);
  };

  return (
    <div style={{ padding: "36px 40px", maxWidth: 700 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Feedback & Requests</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Share feedback or submit a change request for your engagement.</div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
        {[{ key: "feedback", label: "Share Feedback" }, { key: "change", label: "Change Request" }].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            style={{
              padding: "7px 16px", borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: "pointer",
              background: activeTab === t.key ? theme.primary : "transparent",
              color: activeTab === t.key ? "#fff" : theme.textMuted,
              border: `1px solid ${activeTab === t.key ? theme.primary : theme.border}`,
              fontFamily: "'DM Sans', sans-serif",
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Feedback form */}
      {activeTab === "feedback" && (
        submitted.feedback ? (
          <Card>
            <div style={{ textAlign: "center", padding: "28px 0" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>🙏</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: theme.primary, marginBottom: 6 }}>Thank you for your feedback</div>
              <div style={{ fontSize: 13, color: theme.textMuted }}>Your response has been shared with the M&M team.</div>
            </div>
          </Card>
        ) : (
          <Card>
            <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 20 }}>Share Your Feedback</div>

            {/* Star rating */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text, marginBottom: 8 }}>Overall Rating</div>
              <div style={{ display: "flex", gap: 6 }}>
                {[1,2,3,4,5].map(star => (
                  <button key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 2, fontSize: 28, color: star <= (hovered || rating) ? theme.accent : theme.border, transition: "color 0.1s" }}>
                    ★
                  </button>
                ))}
              </div>
            </div>

            {/* NPS */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text, marginBottom: 4 }}>How likely are you to recommend M&M Operations?</div>
              <div style={{ fontSize: 11, color: theme.textMuted, marginBottom: 10 }}>0 = Not at all · 10 = Extremely likely</div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                  <button key={n} onClick={() => setNps(n)}
                    style={{
                      width: 36, height: 36, borderRadius: 8, border: `1px solid ${nps === n ? theme.primary : theme.border}`,
                      background: nps === n ? theme.primary : "#fff",
                      color: nps === n ? "#fff" : theme.text,
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                    }}>
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Message */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text, marginBottom: 6 }}>Your feedback</div>
              <textarea value={message} onChange={e => setMessage(e.target.value)}
                placeholder="Tell us about your experience working with M&M…"
                style={{ ...INPUT, minHeight: 100, resize: "vertical" }} />
            </div>

            <Button onClick={submitFeedback} disabled={!rating || !message.trim() || savingFb}>
              {savingFb ? "Submitting…" : "Submit Feedback"}
            </Button>
          </Card>
        )
      )}

      {/* Change request form */}
      {activeTab === "change" && (
        submitted.change ? (
          <Card>
            <div style={{ textAlign: "center", padding: "28px 0" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>✓</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: theme.primary, marginBottom: 6 }}>Change request submitted</div>
              <div style={{ fontSize: 13, color: theme.textMuted, lineHeight: 1.6 }}>
                Your M&M team will review and respond. If approved, your SOW will be updated accordingly.
              </div>
              <button onClick={() => setSubmitted(p => ({ ...p, change: false }))} style={{ marginTop: 16, background: "none", border: "none", color: theme.primary, fontWeight: 600, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                Submit another request
              </button>
            </div>
          </Card>
        ) : (
          <Card>
            <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 20 }}>Change Request</div>
            <div style={{ padding: "10px 14px", borderRadius: 8, background: theme.accentSoft, border: `1px solid ${theme.accent}44`, fontSize: 12, color: theme.text, marginBottom: 20, lineHeight: 1.6 }}>
              Change requests are reviewed by the M&M team. Approved changes will result in an updated SOW. Scope changes may affect pricing.
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text, marginBottom: 6 }}>Type of Change</div>
              <select value={changeType} onChange={e => setChangeType(e.target.value)} style={{ ...INPUT }}>
                <option value="">Select a change type…</option>
                <option value="Scope Expansion">Scope Expansion</option>
                <option value="Scope Reduction">Scope Reduction</option>
                <option value="Date Change">Date Change</option>
                <option value="Venue Change">Venue Change</option>
                <option value="Headcount Change">Headcount Change</option>
                <option value="Deliverable Update">Deliverable Update</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text, marginBottom: 6 }}>Description</div>
              <textarea value={changeDesc} onChange={e => setChangeDesc(e.target.value)}
                placeholder="Describe the change you're requesting and the reason for it…"
                style={{ ...INPUT, minHeight: 100, resize: "vertical" }} />
            </div>

            <Button onClick={submitChangeRequest} disabled={!changeType || !changeDesc.trim() || savingCr}>
              {savingCr ? "Submitting…" : "Submit Request"}
            </Button>
          </Card>
        )
      )}
    </div>
  );
}
