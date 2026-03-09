import { theme } from "../theme";
import { Card, StatusBadge } from "../components/UI";

export default function Financials({ invoices }) {
  const total   = invoices.reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const paid    = invoices.filter(i => i.status === "paid").reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const pending = invoices.filter(i => i.status === "sent" || i.status === "draft").reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);
  const overdue = invoices.filter(i => i.status === "overdue").reduce((s, i) => s + (parseFloat(i.amount) || 0), 0);

  return (
    <div style={{ padding: "36px 40px", maxWidth: 800 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Financials</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Invoice history and payment status for your engagement.</div>
      </div>

      {/* Summary row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        {[
          { label: "Total",   value: total,   color: theme.primary },
          { label: "Paid",    value: paid,    color: theme.success },
          { label: "Pending", value: pending, color: theme.warning },
          { label: "Overdue", value: overdue, color: overdue > 0 ? theme.danger : theme.textMuted },
        ].map(s => (
          <Card key={s.label} style={{ padding: "16px 18px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>${s.value.toLocaleString()}</div>
          </Card>
        ))}
      </div>

      {/* Invoice list */}
      <Card>
        <div style={{ fontSize: 12, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>Invoices</div>
        {invoices.length === 0 ? (
          <div style={{ fontSize: 13, color: theme.textMuted, padding: "12px 0" }}>No invoices on file yet.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${theme.border}` }}>
                {["Invoice", "Amount", "Due Date", "Status"].map(h => (
                  <th key={h} style={{ padding: "6px 12px 10px 0", textAlign: "left", fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => (
                <tr key={inv.id} style={{ borderBottom: `1px solid ${theme.border}`, background: i % 2 === 0 ? "#fff" : theme.background }}>
                  <td style={{ padding: "12px 12px 12px 0", fontWeight: 600, color: theme.text, fontSize: 13 }}>{inv.label}</td>
                  <td style={{ padding: "12px 12px 12px 0", fontWeight: 700, color: theme.primary, fontSize: 13 }}>${parseFloat(inv.amount || 0).toLocaleString()}</td>
                  <td style={{ padding: "12px 12px 12px 0", color: theme.textMuted, fontSize: 13 }}>{inv.due_date || "—"}</td>
                  <td style={{ padding: "12px 12px 12px 0" }}><StatusBadge status={inv.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <div style={{ marginTop: 20, fontSize: 12, color: theme.textMuted, lineHeight: 1.6 }}>
        Questions about an invoice? Reach out to your M&M contact or message us directly through the portal.
      </div>
    </div>
  );
}
