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
        <Card>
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
    </div>
  );
}
