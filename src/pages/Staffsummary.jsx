import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { theme } from "../theme";
import { Card, Spinner, StatusBadge } from "../components/UI";

const Bar = ({ pct, color = theme.primary, height = 8 }) => (
  <div style={{ width: "100%", height, borderRadius: 999, background: theme.border, overflow: "hidden" }}>
    <div style={{ width: `${Math.min(100, pct || 0)}%`, height: "100%", background: color, borderRadius: 999, transition: "width 0.5s ease" }} />
  </div>
);

const rateColor = (r) => r >= 80 ? "#2d7a46" : r >= 60 ? theme.warning : theme.danger;

export default function StaffSummary({ events }) {
  const [loading,    setLoading]    = useState(true);
  const [eventStats, setEventStats] = useState([]);
  const [selected,   setSelected]   = useState(null);

  useEffect(() => { if (events.length) load(); }, [events]);

  const load = async () => {
    setLoading(true);
    const results = await Promise.all(events.map(async (e) => {
      const [rosterSnap, ciSnap, shiftSnap] = await Promise.all([
        getDocs(collection(db, "events", e.id, "roster")),
        getDocs(query(collection(db, "check_ins"), where("eventId", "==", e.id))),
        getDocs(collection(db, "events", e.id, "shifts")),
      ]);

      const roster   = rosterSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const checkIns = ciSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const shifts   = shiftSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      const volunteers   = roster.filter(r => !r.isContractor);
      const contractors  = roster.filter(r =>  r.isContractor);
      const checkedInIds = new Set(checkIns.map(c => c.uid || c.userId));

      const rostered    = roster.length;
      const checkedIn   = checkIns.length;
      const attRate     = rostered > 0 ? Math.round((checkedIn / rostered) * 100) : 0;

      // Zone breakdown from check-ins
      const zoneMap = {};
      checkIns.forEach(c => {
        const z = c.zone || "Unassigned";
        zoneMap[z] = (zoneMap[z] || 0) + 1;
      });
      const zones = Object.entries(zoneMap).sort((a, b) => b[1] - a[1]);

      // Shift fill rate
      const totalCapacity  = shifts.reduce((s, sh) => s + (sh.capacity || 0), 0);
      const totalAssigned  = shifts.reduce((s, sh) => s + (sh.assigned?.length || 0), 0);
      const shiftFillRate  = totalCapacity > 0 ? Math.round((totalAssigned / totalCapacity) * 100) : null;

      // Role breakdown
      const roleMap = {};
      roster.forEach(r => {
        const role = r.isContractor ? "Contractor" : r.isTeamLead ? "Team Lead" : "Volunteer";
        roleMap[role] = (roleMap[role] || 0) + 1;
      });

      return {
        event: e,
        rostered, checkedIn, attRate,
        volunteers: volunteers.length,
        contractors: contractors.length,
        teamLeads: roster.filter(r => r.isTeamLead).length,
        zones, shiftFillRate, roleMap,
        status: e.status || "active",
      };
    }));

    const filtered = results.filter(r => r.rostered > 0);
    setEventStats(filtered);
    if (filtered.length > 0) setSelected(filtered[0].event.id);
    setLoading(false);
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Spinner size={32} />
    </div>
  );

  const active = eventStats.find(s => s.event.id === selected);

  return (
    <div style={{ padding: "36px 40px", maxWidth: 860, fontFamily: "'DM Sans', sans-serif" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Staff Summary</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>Crew coverage and attendance for your events</div>
      </div>

      {eventStats.length === 0 ? (
        <Card>
          <div style={{ fontSize: 13, color: theme.textMuted, padding: "12px 0" }}>No staff data available yet. Check back closer to your event.</div>
        </Card>
      ) : (
        <>
          {/* Event selector — if multiple events */}
          {eventStats.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
              {eventStats.map(s => (
                <button
                  key={s.event.id}
                  onClick={() => setSelected(s.event.id)}
                  style={{
                    padding: "8px 16px", borderRadius: 8, border: `1.5px solid ${selected === s.event.id ? theme.primary : theme.border}`,
                    background: selected === s.event.id ? theme.primary : "#fff",
                    color: selected === s.event.id ? "#fff" : theme.text,
                    fontSize: 13, fontWeight: 600, cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                  }}
                >
                  {s.event.event_nickname || s.event.name}
                </button>
              ))}
            </div>
          )}

          {active && (
            <>
              {/* Top stat row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "Total Rostered",    value: active.rostered,     icon: "◎", color: theme.primary },
                  { label: "Checked In",         value: active.checkedIn,    icon: "✓", color: "#2d7a46" },
                  { label: "Attendance Rate",    value: `${active.attRate}%`, icon: "◉", color: rateColor(active.attRate) },
                  { label: "Team Leads",         value: active.teamLeads,    icon: "◆", color: theme.primary },
                  ...(active.shiftFillRate !== null ? [{ label: "Shift Fill Rate", value: `${active.shiftFillRate}%`, icon: "▣", color: rateColor(active.shiftFillRate) }] : []),
                ].map(s => (
                  <div key={s.label} style={{ padding: "16px 18px", borderRadius: 12, background: "#fff", border: `1px solid ${theme.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{s.label}</div>
                      <span style={{ fontSize: 16 }}>{s.icon}</span>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Attendance bar */}
              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Attendance Rate</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <Bar pct={active.attRate} color={rateColor(active.attRate)} height={12} />
                  </div>
                  <span style={{ fontSize: 18, fontWeight: 700, color: rateColor(active.attRate), minWidth: 48, textAlign: "right" }}>{active.attRate}%</span>
                </div>
                <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 10 }}>
                  {active.checkedIn} of {active.rostered} rostered crew members checked in
                  {active.attRate >= 80 && <span style={{ color: "#2d7a46", fontWeight: 600 }}> — Strong turnout</span>}
                  {active.attRate < 60 && active.rostered > 0 && <span style={{ color: theme.danger, fontWeight: 600 }}> — M&M is managing this</span>}
                </div>
              </Card>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

                {/* Role breakdown */}
                <Card>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Crew Breakdown</div>
                  {Object.entries(active.roleMap).map(([role, count], i, arr) => (
                    <div key={role} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < arr.length - 1 ? `1px solid ${theme.border}` : "none" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 13, color: theme.text, fontWeight: 500 }}>{role}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: theme.primary }}>{count}</span>
                        </div>
                        <Bar pct={(count / active.rostered) * 100} color={theme.primary} height={5} />
                      </div>
                    </div>
                  ))}
                </Card>

                {/* Zone coverage */}
                <Card>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Coverage by Zone</div>
                  {active.zones.length === 0 ? (
                    <div style={{ fontSize: 13, color: theme.textMuted, fontStyle: "italic" }}>
                      {active.checkedIn > 0 ? "Zone data not yet available." : "No check-ins recorded yet."}
                    </div>
                  ) : active.zones.slice(0, 6).map(([zone, count], i, arr) => (
                    <div key={zone} style={{ padding: "8px 0", borderBottom: i < arr.length - 1 ? `1px solid ${theme.border}` : "none" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: theme.text }}>{zone}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: theme.primary }}>{count}</span>
                      </div>
                      <Bar pct={(count / active.checkedIn) * 100} color={theme.secondary || "#58B06C"} height={5} />
                    </div>
                  ))}
                </Card>

              </div>

              {/* M&M note */}
              <div style={{ marginTop: 16, padding: "14px 18px", borderRadius: 10, background: `${theme.primary}08`, border: `1px solid ${theme.primary}20` }}>
                <div style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.7 }}>
                  <strong style={{ color: theme.primary }}>From your M&M team:</strong> This summary reflects live Axis data. Your crew is being coordinated in real time — any coverage issues are actively managed by your ops lead. Reach out via Messages if you have questions.
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}