import { theme } from "../theme";
import { Card } from "../components/UI";

const PILLAR_LABELS = {
  p1: { label: "Event Execution",              color: "#2563eb", bg: "#e8f0fe" },
  p2: { label: "Leadership Training",          color: "#7c3aed", bg: "#f3e8ff" },
  p3: { label: "Joint Planning",               color: "#0891b2", bg: "#e0f7fa" },
  p4: { label: "Infrastructure Advisory",      color: "#c9a84c", bg: "#fdf6e3" },
};

export default function Deliverables({ events }) {
  // Collect events that have deliverables marked as notified
  const delivEvents = events.filter(e => e.deliverables?.status === "notified" && e.deliverables?.folder_url);

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Deliverables</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Final completed documents and materials from your engagement. All files are in Google Drive — read only.</div>
      </div>

      {delivEvents.length === 0 ? (
        <Card>
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📁</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: theme.text, marginBottom: 6 }}>Deliverables coming soon</div>
            <div style={{ fontSize: 13, color: theme.textMuted, maxWidth: 340, margin: "0 auto", lineHeight: 1.6 }}>
              Your M&M team will notify you here when your completed deliverables are ready to access.
            </div>
          </div>
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {delivEvents.map(e => {
            const pillarKey = e.pillar || e.disc_pillar || "p1";
            const pillar = PILLAR_LABELS[pillarKey] || PILLAR_LABELS.p1;
            const notifiedDate = e.deliverables.notified_at
              ? new Date(e.deliverables.notified_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
              : null;

            return (
              <Card key={e.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: theme.primary, marginBottom: 4 }}>
                      {e.event_nickname || e.name}
                    </div>
                    {notifiedDate && (
                      <div style={{ fontSize: 12, color: theme.textMuted }}>Available since {notifiedDate}</div>
                    )}
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 999,
                    background: pillar.bg, color: pillar.color,
                    border: `1px solid ${pillar.color}33`,
                  }}>
                    {pillar.label}
                  </span>
                </div>

                <a
                  href={e.deliverables.folder_url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "14px 16px", borderRadius: 10,
                    background: theme.background, border: `1px solid ${theme.border}`,
                    textDecoration: "none", transition: "border-color 0.15s ease",
                  }}
                >
                  <span style={{ fontSize: 22 }}>📁</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: theme.primary }}>Open Deliverables Folder</div>
                    <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>Opens in Google Drive · Read only</div>
                  </div>
                  <span style={{ fontSize: 16, color: theme.textMuted }}>↗</span>
                </a>
              </Card>
            );
          })}
        </div>
      )}

      <div style={{ marginTop: 20, fontSize: 12, color: theme.textMuted, lineHeight: 1.6 }}>
        Files are read-only. To request changes, use the Change Request form or message your M&M team directly.
      </div>
    </div>
  );
}
