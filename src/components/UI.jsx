import { theme } from "../theme";

export const Spinner = ({ size = 24 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    border: `3px solid ${theme.border}`,
    borderTopColor: theme.accent,
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  }} />
);

export const Card = ({ children, style = {} }) => (
  <div style={{
    background: theme.surface,
    border: `1px solid ${theme.border}`,
    borderRadius: 12,
    padding: "20px 22px",
    ...style,
  }}>
    {children}
  </div>
);

export const SectionLabel = ({ children }) => (
  <div style={{
    fontSize: 11, fontWeight: 700, color: theme.textMuted,
    textTransform: "uppercase", letterSpacing: "0.1em",
    marginBottom: 12, marginTop: 28,
  }}>
    {children}
  </div>
);

export const StatusBadge = ({ status }) => {
  const map = {
    draft:    { bg: theme.background,    text: theme.textMuted,  label: "Draft" },
    sent:     { bg: "#e8f0fe",           text: "#2563eb",        label: "Sent" },
    paid:     { bg: theme.successSoft,   text: theme.success,    label: "Paid" },
    overdue:  { bg: theme.dangerSoft,    text: theme.danger,     label: "Overdue" },
    pending:  { bg: theme.warningSoft,   text: theme.warning,    label: "Pending" },
    approved: { bg: theme.successSoft,   text: theme.success,    label: "Approved" },
    declined: { bg: theme.dangerSoft,    text: theme.danger,     label: "Declined" },
    notified: { bg: theme.successSoft,   text: theme.success,    label: "Ready" },
    active:   { bg: "#e8f0fe",           text: "#2563eb",        label: "Active" },
    completed:{ bg: theme.successSoft,   text: theme.success,    label: "Completed" },
  };
  const s = map[status] || map.pending;
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999,
      background: s.bg, color: s.text,
      border: `1px solid ${s.text}33`,
    }}>
      {s.label}
    </span>
  );
};

export const Button = ({ children, onClick, disabled, variant = "primary", size = "md", style = {} }) => {
  const base = {
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 700,
    borderRadius: 8,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "all 0.15s ease",
    border: "none",
    ...style,
  };
  const sizes = {
    sm: { fontSize: 12, padding: "6px 14px" },
    md: { fontSize: 13, padding: "10px 20px" },
    lg: { fontSize: 15, padding: "13px 26px" },
  };
  const variants = {
    primary: { background: theme.primary, color: "#fff" },
    accent:  { background: theme.accent,  color: theme.primary },
    outline: { background: "transparent", color: theme.primary, border: `1px solid ${theme.border}` },
    danger:  { background: theme.danger,  color: "#fff" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...sizes[size], ...variants[variant] }}>
      {children}
    </button>
  );
};
