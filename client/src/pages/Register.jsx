import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/button";

export default function Register() {
  const { handleLogin } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function setVal(k, v){ setForm((f)=>({ ...f, [k]: v })); }

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password
      };
      const res = await api.post("/auth/register", payload);
      // auto login on register
      // handleLogin(res.data.token, res.data.user);
      nav("/login", { replace: true });
    } catch (e) {
      setErr(e?.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-sm">Name</label>
              <Input required value={form.name} onChange={(e)=>setVal("name", e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Email</label>
              <Input type="email" required value={form.email} onChange={(e)=>setVal("email", e.target.value)} />
            </div>
            <div>
              <label className="text-sm">Password</label>
              <Input type="password" required minLength={6} value={form.password} onChange={(e)=>setVal("password", e.target.value)} />
            </div>
            {err && <div className="text-sm text-destructive">{err}</div>}
            <Button disabled={busy} type="submit" className="w-full">{busy ? "Creating…" : "Create account"}</Button>
          </form>
          <div className="text-sm mt-4">
            Have an account? <Link className="underline" to="/login">Sign in</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
