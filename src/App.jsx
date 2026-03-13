import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db, auth } from "./firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "./hooks/useAuth";
import { theme } from "./theme";
import { Spinner } from "./components/UI";
import Shell        from "./components/Shell";
import Auth         from "./pages/Auth";
import Overview     from "./pages/Overview";
import Engagements  from "./pages/Engagements";
import Financials   from "./pages/Financials";
import Documents    from "./pages/Documents";
import Deliverables from "./pages/Deliverables";
import Milestones   from "./pages/Milestones";
import Incidents    from "./pages/Incidents";
import Messages     from "./pages/Messages";
import Feedback        from "./pages/Feedback";
import StaffSummary    from "./pages/Staffsummary";
import PostEventSummary from "./pages/PostEventSummary";

export default function App() {
  const { user, clientRecord, loadingClient } = useAuth();
  const [activePage, setActivePage] = useState("home");

  // Data
  const [events,    setEvents]    = useState([]);
  const [invoices,  setInvoices]  = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    if (clientRecord?.id) loadData();
  }, [clientRecord?.id]);

  const loadData = async () => {
    const [evSnap, invSnap] = await Promise.all([
      getDocs(query(collection(db, "events"), where("pipeline_id", "==", clientRecord.id))),
      getDocs(collection(db, "pipeline", clientRecord.id, "invoices")),
    ]);

    const evts = evSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    setEvents(evts);
    setInvoices(invSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (a.created_at||"").localeCompare(b.created_at||"")));

    // Load incidents for those events — only client_visible ones
    if (evts.length > 0) {
      const eventNames = evts.map(e => e.event_nickname || e.name).filter(Boolean);
      // Firestore doesn't support array 'in' on string fields cleanly so fetch all and filter
      const incSnap = await getDocs(collection(db, "incident_reports"));
      const allInc = incSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      setIncidents(allInc.filter(i => eventNames.includes(i.event) && i.client_visible));
    }

    setDataLoaded(true);
  };

  // Loading state
  if (user === undefined || loadingClient) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: theme.background }}>
        <Spinner size={36} />
      </div>
    );
  }

  // Not logged in
  if (!user) return <Auth />;

  // Logged in but no client record found
  if (!clientRecord) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: theme.background, fontFamily: "'DM Sans', sans-serif", padding: 24 }}>
        <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>
        <div style={{ width: "100%", maxWidth: 440 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: theme.primary, margin: "0 auto 14px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: theme.accent, fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>M</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>M&M Operations</div>
            <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 3 }}>Client Portal</div>
          </div>
          <div style={{ background: theme.surface, borderRadius: 16, padding: "28px", border: `1px solid ${theme.border}`, boxShadow: "0 4px 24px rgba(27,43,75,0.07)" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif", marginBottom: 10 }}>
              Portal access is by invitation only
            </div>
            <div style={{ fontSize: 13, color: theme.textMuted, lineHeight: 1.8, marginBottom: 20 }}>
              Access to this portal is provided by your M&M Engagement Manager as part of your onboarding. If you haven't received an invitation yet, your engagement may still be in progress.
            </div>
            <div style={{ padding: "14px 16px", borderRadius: 10, background: theme.accentSoft, border: `1px solid ${theme.accent}33`, marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: theme.primary, marginBottom: 4 }}>Already registered and seeing this?</div>
              <div style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.7 }}>
                You're signed in as <strong style={{ color: theme.text }}>{user.email}</strong>. If this doesn't match the email your M&M team used for your invitation, try signing in with a different address.
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a href="mailto:ops@motionmethodgroup.com?subject=Client Portal Access"
                style={{ display: "block", textAlign: "center", padding: "12px", borderRadius: 8, background: theme.primary, color: "#fff", fontWeight: 700, fontSize: 13, textDecoration: "none", fontFamily: "'DM Sans', sans-serif" }}>
                Contact Your Engagement Manager
              </a>
              <button onClick={() => signOut(auth)}
                style={{ width: "100%", padding: "11px", borderRadius: 8, border: `1px solid ${theme.border}`, background: "transparent", color: theme.textMuted, fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                Sign out and try a different account
              </button>
            </div>
          </div>
          <div style={{ textAlign: "center", fontSize: 11, color: theme.textMuted, marginTop: 20 }}>
            M&M Operations · ops@motionmethodgroup.com
          </div>
        </div>
      </div>
    );
  }

  const pageProps = { clientRecord, events, invoices, incidents, user };

  const pages = {
    home:         <Overview     {...pageProps} />,
    engagements:  <Engagements  {...pageProps} />,
    financials:   <Financials   {...pageProps} />,
    documents:    <Documents    {...pageProps} />,
    deliverables: <Deliverables {...pageProps} />,
    milestones:   <Milestones   {...pageProps} />,
    incidents:    <Incidents    {...pageProps} />,
    messages:     <Messages     {...pageProps} />,
    feedback:        <Feedback        {...pageProps} />,
    staff_summary:   <StaffSummary    {...pageProps} />,
    post_event:      <PostEventSummary {...pageProps} />,
  };

  return (
    <Shell activePage={activePage} setActivePage={setActivePage} clientRecord={clientRecord}>
      <style>{"* { box-sizing: border-box; margin: 0; padding: 0; } @keyframes spin { to { transform: rotate(360deg); } }"}</style>
      {dataLoaded || activePage === "messages" || activePage === "feedback"
        ? pages[activePage] || null
        : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
            <Spinner size={32} />
          </div>
        )
      }
    </Shell>
  );
}