import { useEffect, useState } from "react";
import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { theme } from "../theme";
import { Card, Spinner } from "../components/UI";

const Bar = ({ pct, color = theme.primary, height = 8 }) => (
  <div style={{ width: "100%", height, borderRadius: 999, background: theme.border, overflow: "hidden" }}>
    <div style={{ width: `${Math.min(100, pct || 0)}%`, height: "100%", background: color, borderRadius: 999, transition: "width 0.5s ease" }} />
  </div>
);

const rateColor = (r) => r >= 80 ? "#2d7a46" : r >= 60 ? theme.warning : theme.danger;

const Pill = ({ children, color = theme.primary }) => (
  <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 999, background: `${color}12`, color, border: `1px solid ${color}22` }}>{children}</span>
);

export default function PostEventSummary({ events, clientRecord }) {
  const [loading,    setLoading]    = useState(true);
  const [summaries,  setSummaries]  = useState([]);
  const [selected,   setSelected]   = useState(null);

  // Only show completed/closed events
  const closedEvents = events.filter(e => e.status === "complete" || e.status === "closed" || e.status === "done");

  useEffect(() => { if (closedEvents.length) load(); else setLoading(false); }, [events]);

  const load = async () => {
    setLoading(true);
    const results = await Promise.all(closedEvents.map(async (e) => {
      const [rosterSnap, ciSnap, coSnap, irSnap, shiftSnap] = await Promise.all([
        getDocs(collection(db, "events", e.id, "roster")),
        getDocs(query(collection(db, "check_ins"),  where("eventId", "==", e.id))),
        getDocs(query(collection(db, "check_outs"), where("eventId", "==", e.id))),
        getDocs(collection(db, "incident_reports")),
        getDocs(collection(db, "events", e.id, "shifts")),
      ]);

      const roster    = rosterSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const checkIns  = ciSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const checkOuts = coSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const incidents = irSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        .filter(i => (i.event === (e.event_nickname || e.name)) && i.client_visible);
      const shifts    = shiftSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      const rostered  = roster.length;
      const checkedIn = checkIns.length;
      const attRate   = rostered > 0 ? Math.round((checkedIn / rostered) * 100) : 0;

      const totalCapacity = shifts.reduce((s, sh) => s + (sh.capacity || 0), 0);
      const totalAssigned = shifts.reduce((s, sh) => s + (sh.assigned?.length || 0), 0);
      const shiftFillRate = totalCapacity > 0 ? Math.round((totalAssigned / totalCapacity) * 100) : null;

      const zoneMap = {};
      checkIns.forEach(c => { const z = c.zone || "Unassigned"; zoneMap[z] = (zoneMap[z] || 0) + 1; });
      const topZones = Object.entries(zoneMap).sort((a, b) => b[1] - a[1]).slice(0, 5);

      const openIncidents     = incidents.filter(i => i.status !== "resolved" && i.status !== "closed").length;
      const resolvedIncidents = incidents.filter(i => i.status === "resolved" || i.status === "closed").length;

      // Duration
      const firstCI = checkIns.reduce((min, c) => {
        const t = c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
        return (!min || t < min) ? t : min;
      }, null);
      const lastCO = checkOuts.reduce((max, c) => {
        const t = c.timestamp?.toDate ? c.timestamp.toDate() : new Date(c.timestamp);
        return (!max || t > max) ? t : max;
      }, null);
      const durationHrs = firstCI && lastCO
        ? Math.round(((lastCO - firstCI) / 3600000) * 10) / 10
        : null;

      // Debrief notes from event doc (if set)
      const eventDoc = await getDoc(doc(db, "events", e.id));
      const debrief  = eventDoc.data()?.client_debrief_note || null;

      return {
        event: e,
        rostered, checkedIn, attRate,
        shiftFillRate, topZones,
        incidents: incidents.length, openIncidents, resolvedIncidents,
        durationHrs, debrief,
        teamLeads:   roster.filter(r => r.isTeamLead).length,
        contractors: roster.filter(r => r.isContractor).length,
      };
    }));

    setSummaries(results);
    if (results.length > 0) setSelected(results[0].event.id);
    setLoading(false);
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Spinner size={32} />
    </div>
  );

  const active = summaries.find(s => s.event.id === selected);

  return (
    <div style={{ padding: "36px 40px", maxWidth: 860, fontFamily: "'DM Sans', sans-serif" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>Post-Event Summary</h1>
        <div style={{ fontSize: 13, color: theme.textMuted }}>How your event went — by the numbers</div>
      </div>

      {closedEvents.length === 0 ? (
        <Card>
          <div style={{ fontSize: 13, color: theme.textMuted, padding: "8px 0", lineHeight: 1.7 }}>
            Post-event summaries will appear here once your event has been completed and closed out by your M&M team. Check back after your event.
          </div>
        </Card>
      ) : (
        <>
          {/* Event selector */}
          {summaries.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
              {summaries.map(s => (
                <button key={s.event.id} onClick={() => setSelected(s.event.id)} style={{
                  padding: "8px 16px", borderRadius: 8,
                  border: `1.5px solid ${selected === s.event.id ? theme.primary : theme.border}`,
                  background: selected === s.event.id ? theme.primary : "#fff",
                  color: selected === s.event.id ? "#fff" : theme.text,
                  fontSize: 13, fontWeight: 600, cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                }}>
                  {s.event.event_nickname || s.event.name}
                </button>
              ))}
            </div>
          )}

          {active && (
            <>
              {/* Event header */}
              <div style={{ padding: "20px 24px", borderRadius: 12, background: theme.primary, marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", fontFamily: "'Playfair Display', serif", marginBottom: 4 }}>
                    {active.event.event_nickname || active.event.name}
                  </div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {active.event.event_date && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{active.event.event_date}</span>}
                    {active.durationHrs && <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>~{active.durationHrs} hrs of coverage</span>}
                  </div>
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 999, background: "rgba(255,255,255,0.15)", color: "#fff", letterSpacing: "0.08em" }}>
                  COMPLETED
                </div>
              </div>

              {/* Key stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(155px, 1fr))", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "Total Crew",      value: active.rostered,       color: theme.primary, icon: "◎" },
                  { label: "Attendance Rate", value: `${active.attRate}%`,  color: rateColor(active.attRate), icon: "✓" },
                  { label: "Team Leads",      value: active.teamLeads,      color: theme.primary, icon: "◆" },
                  { label: "Incidents",       value: active.incidents || "None", color: active.incidents > 0 ? theme.warning : "#2d7a46", icon: "⚠" },
                  ...(active.shiftFillRate !== null ? [{ label: "Shift Fill Rate", value: `${active.shiftFillRate}%`, color: rateColor(active.shiftFillRate), icon: "▣" }] : []),
                ].map(s => (
                  <div key={s.label} style={{ padding: "16px 18px", borderRadius: 12, background: "#fff", border: `1px solid ${theme.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{s.label}</div>
                      <span style={{ fontSize: 15 }}>{s.icon}</span>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>

                {/* Attendance detail */}
                <Card>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Attendance Detail</div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: theme.text }}>Crew attendance</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: rateColor(active.attRate) }}>{active.attRate}%</span>
                    </div>
                    <Bar pct={active.attRate} color={rateColor(active.attRate)} height={10} />
                  </div>
                  <div style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.8 }}>
                    <div>{active.checkedIn} of {active.rostered} crew checked in</div>
                    {active.contractors > 0 && <div>{active.contractors} contractor{active.contractors > 1 ? "s" : ""} on site</div>}
                    {active.attRate >= 85 && <div style={{ color: "#2d7a46", fontWeight: 600, marginTop: 4 }}>Excellent turnout ✓</div>}
                    {active.attRate < 70 && active.rostered > 0 && <div style={{ color: theme.warning, fontWeight: 600, marginTop: 4 }}>M&M managed coverage gaps in real time</div>}
                  </div>
                </Card>

                {/* Zone coverage */}
                <Card>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>Top Zones by Coverage</div>
                  {active.topZones.length === 0 ? (
                    <div style={{ fontSize: 13, color: theme.textMuted, fontStyle: "italic" }}>Zone data not available.</div>
                  ) : active.topZones.map(([zone, count], i, arr) => (
                    <div key={zone} style={{ padding: "7px 0", borderBottom: i < arr.length - 1 ? `1px solid ${theme.border}` : "none" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 13, color: theme.text }}>{zone}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: theme.primary }}>{count}</span>
                      </div>
                      <Bar pct={(count / active.checkedIn) * 100} color={theme.secondary || "#58B06C"} height={5} />
                    </div>
                  ))}
                </Card>

              </div>

              {/* Incidents */}
              {active.incidents > 0 && (
                <Card style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Incident Overview</div>
                  <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: active.openIncidents > 0 ? theme.warning : "#2d7a46" }}>{active.incidents}</div>
                      <div style={{ fontSize: 12, color: theme.textMuted }}>Total reported</div>
                    </div>
                    <div style={{ width: 1, background: theme.border }} />
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#2d7a46" }}>{active.resolvedIncidents}</div>
                      <div style={{ fontSize: 12, color: theme.textMuted }}>Resolved</div>
                    </div>
                    {active.openIncidents > 0 && (
                      <>
                        <div style={{ width: 1, background: theme.border }} />
                        <div>
                          <div style={{ fontSize: 22, fontWeight: 700, color: theme.warning }}>{active.openIncidents}</div>
                          <div style={{ fontSize: 12, color: theme.textMuted }}>Still open</div>
                        </div>
                      </>
                    )}
                  </div>
                  {active.openIncidents > 0 && (
                    <div style={{ marginTop: 12, fontSize: 12, color: theme.warning }}>
                      Your M&M team is following up on open incidents. Check the Incidents tab for details.
                    </div>
                  )}
                </Card>
              )}

              {/* M&M debrief note — if set by ops team */}
              {active.debrief ? (
                <Card style={{ marginBottom: 16, borderLeft: `4px solid ${theme.primary}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: theme.primary, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Note from Your M&M Team</div>
                  <div style={{ fontSize: 13, color: theme.text, lineHeight: 1.75 }}>{active.debrief}</div>
                </Card>
              ) : (
                <div style={{ padding: "14px 18px", borderRadius: 10, background: `${theme.primary}08`, border: `1px solid ${theme.primary}20`, marginBottom: 16 }}>
                  <div style={{ fontSize: 12, color: theme.textMuted, lineHeight: 1.7 }}>
                    <strong style={{ color: theme.primary }}>Full debrief coming soon.</strong> Your M&M team will add event notes and recommendations here within 48 hours of your event close. Questions in the meantime? Reach out via Messages.
                  </div>
                </div>
              )}

              {/* Axis Insights upsell — subtle version */}
              <div style={{
                borderRadius: 12,
                background: "linear-gradient(135deg, #0F2A1E 0%, #1C4A36 60%, #2d6e52 100%)",
                padding: "20px 24px",
                display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20,
                position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(235,199,100,0.07)", pointerEvents: "none" }} />
                <div style={{ position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span>✦</span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#EBC764", fontFamily: "'Playfair Display', serif" }}>Want the full picture?</span>
                  </div>
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", lineHeight: 1.6, maxWidth: 420 }}>
                    Axis Insights is M&M's advanced post-event reporting layer — zone-level gap analysis, surge windows, and volunteer performance scores built from your real event data, plus a branded report you can share with your stakeholders.
                  </div>
                </div>
                <a
                  href={`mailto:ops@motionmethodgroup.com?subject=Axis%20Insights%20-%20${encodeURIComponent(active.event.event_nickname || active.event.name)}&body=Hi%20M%26M%20team%2C%20I%27d%20like%20to%20add%20Axis%20Insights%20for%20my%20event.`}
                  style={{
                    flexShrink: 0, display: "block", padding: "10px 20px", borderRadius: 8,
                    background: "#EBC764", color: "#0F2A1E",
                    fontWeight: 800, fontSize: 12, textDecoration: "none",
                    fontFamily: "'DM Sans', sans-serif",
                    boxShadow: "0 2px 12px rgba(235,199,100,0.3)",
                    whiteSpace: "nowrap",
                  }}
                >
                  Add Insights
                </a>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}