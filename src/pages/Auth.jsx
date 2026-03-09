import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../firebase";
import { theme } from "../theme";
import { Spinner } from "../components/UI";

const INPUT = {
  width: "100%", padding: "12px 14px", borderRadius: 8,
  border: `1px solid #D1D5DB`, fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", outline: "none",
  color: theme.text, boxSizing: "border-box",
  background: "#fff",
};

export default function Auth() {
  const [mode,     setMode]     = useState("login"); // login | register | reset
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");

  const handleLogin = async () => {
    if (!email || !password) return;
    setLoading(true); setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      setError(friendlyError(e.code));
    }
    setLoading(false);
  };

  const handleRegister = async () => {
    if (!email || !password) return;
    if (password !== confirm) { setError("Passwords don't match."); return; }
    if (password.length < 8)  { setError("Password must be at least 8 characters."); return; }
    setLoading(true); setError("");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e) {
      setError(friendlyError(e.code));
    }
    setLoading(false);
  };

  const handleReset = async () => {
    if (!email) { setError("Enter your email address."); return; }
    setLoading(true); setError("");
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess("Reset link sent — check your inbox.");
    } catch (e) {
      setError(friendlyError(e.code));
    }
    setLoading(false);
  };

  const friendlyError = (code) => {
    const map = {
      "auth/user-not-found":       "No account found with that email.",
      "auth/wrong-password":       "Incorrect password.",
      "auth/invalid-credential":   "Incorrect email or password.",
      "auth/email-already-in-use": "An account with this email already exists.",
      "auth/too-many-requests":    "Too many attempts. Try again later.",
      "auth/invalid-email":        "Please enter a valid email address.",
    };
    return map[code] || "Something went wrong. Please try again.";
  };

  return (
    <div style={{
      minHeight: "100vh", background: theme.background,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif", padding: 20,
    }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap');"}</style>

      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo / Brand */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: theme.primary, margin: "0 auto 14px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ color: theme.accent, fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>M</span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: theme.primary, fontFamily: "'Playfair Display', serif" }}>
            M&M Operations
          </div>
          <div style={{ fontSize: 13, color: theme.textMuted, marginTop: 4 }}>Client Portal</div>
        </div>

        {/* Card */}
        <div style={{ background: theme.surface, borderRadius: 16, padding: "32px 28px", border: `1px solid ${theme.border}`, boxShadow: "0 4px 24px rgba(27,43,75,0.07)" }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: theme.primary, marginBottom: 22, fontFamily: "'Playfair Display', serif" }}>
            {mode === "login" ? "Sign in to your portal" : mode === "register" ? "Create your account" : "Reset your password"}
          </div>

          {error && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: theme.dangerSoft, color: theme.danger, fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ padding: "10px 14px", borderRadius: 8, background: theme.successSoft, color: theme.success, fontSize: 13, fontWeight: 600, marginBottom: 16 }}>
              {success}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: theme.textMuted, display: "block", marginBottom: 5 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com" style={INPUT}
                onKeyDown={e => e.key === "Enter" && mode === "login" && handleLogin()} />
            </div>

            {mode !== "reset" && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: theme.textMuted, display: "block", marginBottom: 5 }}>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" style={INPUT}
                  onKeyDown={e => e.key === "Enter" && mode === "login" && handleLogin()} />
              </div>
            )}

            {mode === "register" && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: theme.textMuted, display: "block", marginBottom: 5 }}>Confirm Password</label>
                <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                  placeholder="••••••••" style={INPUT} />
              </div>
            )}

            <button
              onClick={mode === "login" ? handleLogin : mode === "register" ? handleRegister : handleReset}
              disabled={loading}
              style={{
                width: "100%", padding: "13px", borderRadius: 8, border: "none",
                background: theme.primary, color: "#fff",
                fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'DM Sans', sans-serif", marginTop: 4,
                opacity: loading ? 0.7 : 1,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}>
              {loading ? <Spinner size={18} /> : null}
              {mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Send Reset Link"}
            </button>
          </div>

          {/* Mode switcher */}
          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
            {mode === "login" && (
              <>
                <button onClick={() => { setMode("register"); setError(""); setSuccess(""); }}
                  style={{ background: "none", border: "none", fontSize: 13, color: theme.primary, cursor: "pointer", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
                  First time? Create your account
                </button>
                <button onClick={() => { setMode("reset"); setError(""); setSuccess(""); }}
                  style={{ background: "none", border: "none", fontSize: 12, color: theme.textMuted, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
                  Forgot password?
                </button>
              </>
            )}
            {(mode === "register" || mode === "reset") && (
              <button onClick={() => { setMode("login"); setError(""); setSuccess(""); }}
                style={{ background: "none", border: "none", fontSize: 13, color: theme.primary, cursor: "pointer", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>
                ← Back to sign in
              </button>
            )}
          </div>
        </div>

        <div style={{ textAlign: "center", fontSize: 11, color: theme.textMuted, marginTop: 20 }}>
          M&M Operations · Confidential Client Portal
        </div>
      </div>
    </div>
  );
}
