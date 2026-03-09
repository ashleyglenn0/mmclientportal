import { theme } from "../theme";
import { Card } from "../components/UI";

// Stage definitions mirroring Pipeline stages
const STAGES = [
  { key: "intake_received",       label: "Intake Received",        desc: "Your inquiry has been received by M&M." },
  { key: "awaiting_qualification",label: "Under Review",           desc: "Our team is reviewing your engagement request." },
  { key: "discovery",             label: "Discovery",              desc: "We're learning about your goals and operational needs." },
  { key: "pricing_sent",          label: "Proposal Sent",          desc: "A proposal has been sent for your review." },
  { key: "proposal_sent",         label: "Engagement Letter Sent", desc: "Your engagement letter is ready for signature." },
  { key: "closing",               label: "Finalizing",             desc: "We're finalizing the details of your engagement." },
  { key: "active",                label: "Engagement Active",      desc: "Your engagement is active and in progress." },
  { key: "active_delivery",       label: "In Delivery",            desc: "M&M is actively delivering on your engagement." },
];

export default function Milestones({ clientRecord, events }) {
  const currentStage = clientRecord?.stage || "intake_received";
  const currentIdx   = STAGES.findIndex(s => s.key === currentStage);

  // Pull milestones from events
  const eventMilestones = events.flatMap(e =>
    (e.milestones || []).map(m => ({ ...m, eventName: e.event_nickname || e.name }))
  );

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Milestones</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Your engagement progress and key dates.</div>
      </div>

      {/* Engagement stage progress */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 18 }}>Engagement Stage</div>
        <div style={{ position: "relative" }}>
          {STAGES.map((stage, i) => {
            const done    = i < currentIdx;
            const current = i === currentIdx;
            const future  = i > currentIdx;
            return (
              <div key={stage.key} style={{ display: "flex", gap: 14, marginBottom: i < STAGES.length - 1 ? 0 : 0 }}>
                {/* Timeline line + dot */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flexShrink: 0 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: "50%", flexShrink: 0, zIndex: 1,
                    background: done ? theme.success : current ? theme.accent : theme.border,
                    border: `2px solid ${done ? theme.success : current ? theme.accent : theme.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {done && <span style={{ fontSize: 9, color: "#fff", fontWeight: 700 }}>✓</span>}
                    {current && <span style={{ width: 6, height: 6, borderRadius: "50%", background: theme.primary, display: "block" }} />}
                  </div>
                  {i < STAGES.length - 1 && (
                    <div style={{ width: 2, flex: 1, minHeight: 28, background: done ? theme.success : theme.border, margin: "2px 0" }} />
                  )}
                </div>
                {/* Content */}
                <div style={{ paddingBottom: i < STAGES.length - 1 ? 16 : 0, paddingTop: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: current ? 700 : 600, color: future ? theme.textMuted : theme.text, marginBottom: 2 }}>
                    {stage.label}
                    {current && <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: theme.accentSoft, color: theme.accent }}>Current</span>}
                  </div>
                  {!future && <div style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.5 }}>{stage.desc}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Event-specific milestones */}
      {eventMilestones.length > 0 && (
        <Card>
          <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Key Dates</div>
          {eventMilestones.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < eventMilestones.length - 1 ? `1px solid ${theme.border}` : "none" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{m.label}</div>
                {m.eventName && <div style={{ fontSize: 11, color: theme.textMuted }}>{m.eventName}</div>}
              </div>
              <div style={{ fontSize: 13, color: theme.textMuted, fontWeight: m.date ? 600 : 400 }}>
                {m.date || "TBD"}
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Event dates */}
      {events.length > 0 && (
        <Card style={{ marginTop: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Event Dates</div>
          {events.map(e => (
            <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${theme.border}` }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{e.event_nickname || e.name}</div>
              <div style={{ fontSize: 13, color: theme.textMuted }}>{e.event_date || "Date TBD"}</div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
