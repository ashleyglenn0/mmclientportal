import { theme } from "../theme";
import { Card, StatusBadge } from "../components/UI";

export default function Incidents({ incidents, events }) {
  // Only show incidents marked client_visible
  const visible = incidents.filter(i => i.client_visible);

  // Post-event summaries from events
  const summaries = events.filter(e => e.client_incident_summary);

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Incidents</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Post-event incident summaries and resolved items from your engagements.</div>
      </div>

      {summaries.length === 0 && visible.length === 0 ? (
        <Card>
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: theme.text, marginBottom: 6 }}>No incidents to report</div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>Incident summaries will appear here after your events, if applicable.</div>
          </div>
        </Card>
      ) : (
        <>
          {/* Post-event summaries */}
          {summaries.map(e => (
            <Card key={e.id} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                Post-Event Summary · {e.event_nickname || e.name}
              </div>
              <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                {e.client_incident_summary}
              </div>
            </Card>
          ))}

          {/* Individual incidents */}
          {visible.length > 0 && (
            <Card>
              <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Incident Log</div>
              {visible.map((inc, i) => (
                <div key={inc.id} style={{ padding: "14px 0", borderBottom: i < visible.length - 1 ? `1px solid ${theme.border}` : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: theme.text }}>{inc.category || "Incident"}</div>
                      <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>{inc.event} · {inc.timestamp ? new Date(inc.timestamp).toLocaleDateString() : "—"}</div>
                    </div>
                    <StatusBadge status={inc.status || "resolved"} />
                  </div>
                  {inc.client_description || inc.description ? (
                    <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.6 }}>
                      {inc.client_description || inc.description}
                    </div>
                  ) : null}
                  {inc.resolution && (
                    <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 8, background: theme.successSoft, fontSize: 12, color: theme.success, fontWeight: 600 }}>
                      Resolution: {inc.resolution}
                    </div>
                  )}
                </div>
              ))}
            </Card>
          )}
        </>
      )}

      <div style={{ marginTop: 20, fontSize: 12, color: theme.textMuted, lineHeight: 1.6 }}>
        Only incidents that have been reviewed and cleared for client visibility are shown here. Questions? Message your M&M team.
      </div>
    </div>
  );
}
