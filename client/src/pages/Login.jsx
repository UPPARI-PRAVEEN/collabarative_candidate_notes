import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/button";

export default function Login() {
  const { handleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || "/dashboard";

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await api.post("/auth/login", {
        email: email.trim(),
        password: password
      });
      debugger
      handleLogin(res.data.token, res.data?.name);
      nav(from, { replace: true });
    } catch (e) {
      setErr(e?.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-sm">Email</label>
              <Input type="email" autoComplete="email" required value={email} onChange={(e)=>setEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Password</label>
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e)=>setPassword(e.target.value)} />
            </div>
            {err && <div className="text-sm text-destructive">{err}</div>}
            <Button disabled={busy} type="submit" className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
          </form>
          <div className="text-sm mt-4">
            New here? <Link className="underline" to="/register">Create an account</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
