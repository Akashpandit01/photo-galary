import React, { useState } from "react";
import { useAuth } from "../auth/AuthProvider";

export default function LoginForm() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "signin") await signIn(username.trim(), password);
      else await signUp(username.trim(), password);
    } catch (e) {
      setErr(e.message || String(e));
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={submit} className="card auth-card">
        <h2>{mode === "signin" ? "Sign In" : "Create Account"}</h2>
        <input placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        {err && <div className="error">{err}</div>}
        <div className="row">
          <button className="btn" type="submit">{mode === "signin" ? "Sign In" : "Sign Up"}</button>
          <button type="button" className="btn ghost" onClick={()=>setMode(m => m==="signin" ? "signup" : "signin")}>
            {mode === "signin" ? "Create account" : "Sign in"}
          </button>
        </div>
        <p className="muted">Demo local auth — stored in your browser only.</p>
      </form>
    </div>
  );
}
