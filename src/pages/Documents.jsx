import { theme } from "../theme";
import { Card } from "../components/UI";

const PILLAR_TAG = { p1: "P1", p2: "P2", p3: "P3", p4: "P4" };

const DocRow = ({ label, url, tag }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${theme.border}` }}>
    <span style={{ fontSize: 18 }}>📄</span>
    <div style={{ flex: 1 }}>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer"
          style={{ fontSize: 13, fontWeight: 600, color: theme.primary, textDecoration: "none" }}>
          {label} ↗
        </a>
      ) : (
        <span style={{ fontSize: 13, fontWeight: 600, color: theme.textMuted }}>{label}</span>
      )}
    </div>
    {tag && (
      <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: theme.accentSoft, color: theme.accent, border: `1px solid ${theme.accent}44` }}>
        {tag}
      </span>
    )}
    {!url && <span style={{ fontSize: 11, color: theme.textMuted }}>Pending</span>}
  </div>
);

export default function Documents({ events }) {
  // Pull docs from all events scoped to this client
  const allDocs = events.flatMap(e =>
    (e.docs || []).map(d => ({ ...d, eventName: e.event_nickname || e.name }))
  );

  // Standard docs from pipeline would be listed here — SOW, proposal, etc.
  const standardDocs = [
    { label: "Statement of Work (SOW)",      urlKey: "sow_url" },
    { label: "Proposal / Engagement Letter", urlKey: "proposal_doc_url" },
    { label: "Signed Agreement",             urlKey: "pandadoc_url" },
  ];

  // Pull from first event that has these — in a real setup these would be on the pipeline record
  const event = events[0] || {};

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Documents</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Your engagement documents and agreements. All files open in Google Drive.</div>
      </div>

      {/* Core engagement docs */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Engagement Documents</div>
        {standardDocs.map(d => (
          <DocRow key={d.label} label={d.label} url={event[d.urlKey]} />
        ))}
        {standardDocs.every(d => !event[d.urlKey]) && (
          <div style={{ fontSize: 13, color: theme.textMuted, padding: "8px 0" }}>Documents will appear here once your engagement is confirmed.</div>
        )}
      </Card>

      {/* Event-linked docs */}
      {allDocs.length > 0 && (
        <Card>
          <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Additional Files</div>
          {allDocs.map((d, i) => (
            <DocRow key={i} label={d.label} url={d.url} />
          ))}
        </Card>
      )}
    </div>
  );
}
