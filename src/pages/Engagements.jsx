import { theme } from "../theme";
import { Card, StatusBadge } from "../components/UI";

const PILLAR_LABELS = {
  p1: "Event Execution",
  p2: "Leadership Training",
  p3: "Joint Planning & Co-Execution",
  p4: "Infrastructure Advisory",
};

export default function Engagements({ clientRecord, events }) {
  const pillar = clientRecord?.disc_pillar || clientRecord?.pillar;

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Engagements</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>All of your engagements with M&M Operations in one place.</div>
      </div>

      {/* Client info card */}
      <Card style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Account Overview</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            ["Organization",      clientRecord?.org_name || "—"],
            ["Contact",           clientRecord?.contact_name || "—"],
            ["Email",             clientRecord?.contact_email || clientRecord?.email || "—"],
            ["Engagement Type",   pillar ? (PILLAR_LABELS[pillar] || pillar) : "—"],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</div>
              <div style={{ fontSize: 13, color: theme.text, fontWeight: 500 }}>{val}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Events */}
      {events.length === 0 ? (
        <Card>
          <div style={{ textAlign: "center", padding: "28px 0" }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>◉</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: theme.text, marginBottom: 4 }}>No events yet</div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>Your events will appear here once your engagement is active.</div>
          </div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {events.map(e => (
            <Card key={e.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif", marginBottom: 4 }}>
                    {e.event_nickname || e.name}
                  </div>
                  <div style={{ fontSize: 12, color: theme.textMuted }}>{e.event_date || "Date TBD"} · {e.venue || "Venue TBD"}</div>
                </div>
                <StatusBadge status={e.status || "active"} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
                {[
                  ["Expected Attendance", e.expected_attendance ? e.expected_attendance.toLocaleString() : "TBD"],
                  ["Event Type",          e.event_type || "—"],
                  ["M&M Pillar",          pillar ? (PILLAR_LABELS[pillar] || pillar) : "—"],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 13, color: theme.text }}>{val}</div>
                  </div>
                ))}
              </div>

              {e.deliverables?.status === "notified" && (
                <div style={{ marginTop: 14, padding: "8px 12px", borderRadius: 8, background: theme.successSoft, border: `1px solid ${theme.success}33`, fontSize: 12, color: theme.success, fontWeight: 600 }}>
                  ✓ Deliverables are ready — check the Deliverables tab
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
