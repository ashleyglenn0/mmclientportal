import { theme } from "../theme";
import { Card, StatusBadge } from "../components/UI";

const PILLAR_LABELS = {
  p1: "Event Execution",
  p2: "Leadership Training",
  p3: "Joint Planning & Co-Execution",
  p4: "Infrastructure Advisory",
};

export default function Overview({ clientRecord, events, invoices }) {
  const activeEvents   = events.filter(e => e.status === "active");
  const unpaidInvoices = invoices.filter(i => i.status === "sent" || i.status === "overdue");
  const totalOwed      = unpaidInvoices.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const overdueCount   = invoices.filter(i => i.status === "overdue").length;

  const pillar = clientRecord?.disc_pillar || clientRecord?.pillar;

  return (
    <div style={{ padding: "36px 40px", maxWidth: 900 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>
          Welcome back{clientRecord?.contact_name ? `, ${clientRecord.contact_name.split(" ")[0]}` : ""}
        </h1>
        <div style={{ fontSize: 14, color: theme.textMuted }}>
          {clientRecord?.org_name || clientRecord?.event_name || "Your engagement"} · M&M Operations
        </div>
      </div>

      {/* Quick stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14, marginBottom: 32 }}>
        {[
          { label: "Active Engagements", value: activeEvents.length || events.length, icon: "◉", color: theme.primary },
          { label: "Open Invoices",       value: unpaidInvoices.length, sub: unpaidInvoices.length > 0 ? `$${totalOwed.toLocaleString()} outstanding` : "All clear", icon: "◎", color: unpaidInvoices.length > 0 ? theme.warning : theme.success },
          { label: "Overdue",             value: overdueCount, icon: "⚠", color: overdueCount > 0 ? theme.danger : theme.success },
          { label: "Engagement Type",     value: pillar ? PILLAR_LABELS[pillar] || pillar : "—", icon: "◈", color: theme.primary, small: true },
        ].map(s => (
          <Card key={s.label} style={{ padding: "18px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{s.label}</div>
              <span style={{ fontSize: 18 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: s.small ? 14 : 26, fontWeight: 700, color: s.color, lineHeight: 1.2 }}>{s.value}</div>
            {s.sub && <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 4 }}>{s.sub}</div>}
          </Card>
        ))}
      </div>

      {/* Your M&M team */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Your M&M Team</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { name: "Ashley Glenn",  role: "Founder · Infrastructure Advisory", email: "ops@motionmethodgroup.com" },
            { name: "Mikal Driver",  role: "Founder · Leadership & Training",    email: "ops@motionmethodgroup.com" },
          ].map(p => (
            <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: theme.primary, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 14, fontWeight: 700, color: theme.accent,
              }}>
                {p.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{p.name}</div>
                <div style={{ fontSize: 11, color: theme.textMuted }}>{p.role}</div>
                <a href={`mailto:${p.email}`} style={{ fontSize: 11, color: theme.primary, textDecoration: "none" }}>{p.email}</a>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Active engagements preview */}
      {events.length > 0 && (
        <Card style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Your Engagements</div>
          {events.slice(0, 3).map(e => (
            <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${theme.border}` }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{e.event_nickname || e.name}</div>
                <div style={{ fontSize: 12, color: theme.textMuted }}>{e.event_date || "Date TBD"}</div>
              </div>
              <StatusBadge status={e.status || "active"} />
            </div>
          ))}
        </Card>
      )}

      {/* ── Axis Insights upsell banner ───────────────────────────────────── */}
      <div style={{
        borderRadius: 14,
        background: "linear-gradient(135deg, #0F2A1E 0%, #1C4A36 60%, #2d6e52 100%)",
        padding: "24px 28px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background orbs */}
        <div style={{ position: "absolute", top: -30, right: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(235,199,100,0.07)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -50, right: 60, width: 130, height: 130, borderRadius: "50%", background: "rgba(235,199,100,0.04)", pointerEvents: "none" }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, position: "relative" }}>

          {/* Left — copy */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 18 }}>✦</span>
              <span style={{ fontSize: 15, fontWeight: 800, color: "#EBC764", fontFamily: "'Playfair Display', serif" }}>Axis Insights</span>
              <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "rgba(235,199,100,0.2)", color: "#EBC764", letterSpacing: "0.08em" }}>ADD-ON</span>
            </div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.65, marginBottom: 16, maxWidth: 440 }}>
              After your event, M&M delivers a full Axis Insights debrief — coverage gaps by zone, check-in patterns, crew performance scoring, and a branded report delivered straight to you. Ask your team about adding Insights to your engagement.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {["Coverage gap analysis", "Check-in surge windows", "Crew performance scores", "Branded PDF deliverable"].map(f => (
                <span key={f} style={{
                  fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 999,
                  background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                }}>{f}</span>
              ))}
            </div>
          </div>

          {/* Right — CTA */}
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <a
              href="mailto:ops@motionmethodgroup.com?subject=Axis%20Insights%20Add-On&body=Hi%20M%26M%20team%2C%20I%27d%20like%20to%20learn%20more%20about%20adding%20Axis%20Insights%20to%20my%20engagement."
              style={{
                display: "block", padding: "12px 24px", borderRadius: 8,
                background: "#EBC764", color: "#0F2A1E",
                fontWeight: 800, fontSize: 13, textDecoration: "none",
                fontFamily: "'DM Sans', sans-serif",
                boxShadow: "0 2px 12px rgba(235,199,100,0.3)",
                whiteSpace: "nowrap", textAlign: "center",
              }}
            >
              Ask About Insights
            </a>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textAlign: "center" }}>
              Available as a post-event add-on
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}