import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { theme } from "../theme";

const NAV_ITEMS = [
  { key: "home",           label: "Overview",       icon: "◉" },
  { key: "engagements",    label: "Engagements",    icon: "◈" },
  { key: "financials",     label: "Financials",     icon: "◎" },
  { key: "documents",      label: "Documents",      icon: "📄" },
  { key: "deliverables",   label: "Deliverables",   icon: "✓" },
  { key: "milestones",     label: "Milestones",     icon: "◆" },
  { key: "incidents",      label: "Incidents",      icon: "⚠" },
  { key: "messages",       label: "Messages",       icon: "◎" },
  { key: "feedback",       label: "Feedback",       icon: "✎" },
  { key: "staff_summary",  label: "Staff Summary",  icon: "◎" },
  { key: "post_event",     label: "Post-Event",     icon: "◈" },
];

export default function Shell({ activePage, setActivePage, clientRecord, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>

      {/* Sidebar */}
      <div style={{
        width: 220, background: theme.primary, display: "flex", flexDirection: "column",
        flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflowY: "auto",
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: theme.accent, fontFamily: "'Playfair Display', serif", letterSpacing: "0.02em" }}>
            M&M Operations
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 2 }}>Client Portal</div>
        </div>

        {/* Client name */}
        {clientRecord && (
          <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", marginBottom: 2 }}>Account</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {clientRecord.org_name || clientRecord.event_name || "Your Account"}
            </div>
          </div>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {NAV_ITEMS.map(item => (
            <button key={item.key} onClick={() => setActivePage(item.key)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                width: "100%", padding: "9px 12px", borderRadius: 8,
                border: "none", cursor: "pointer", textAlign: "left",
                fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: activePage === item.key ? 700 : 500,
                background: activePage === item.key ? "rgba(201,168,76,0.15)" : "transparent",
                color: activePage === item.key ? theme.accent : "rgba(255,255,255,0.65)",
                borderLeft: activePage === item.key ? `3px solid ${theme.accent}` : "3px solid transparent",
                marginBottom: 2, transition: "all 0.15s ease",
              }}>
              <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sign out */}
        <div style={{ padding: "16px 10px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={() => signOut(auth)}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              width: "100%", padding: "9px 12px", borderRadius: 8,
              border: "none", cursor: "pointer", background: "transparent",
              color: "rgba(255,255,255,0.4)", fontSize: 12,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
            }}>
            ↩ Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, background: theme.background, overflowY: "auto" }}>
        {children}
      </div>
    </div>
  );
}