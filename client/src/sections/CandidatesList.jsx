import React, { useEffect, useState } from "react";
import api from "../lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/button";

/**
 * MVP: displays and creates dummy candidates (name, email).
 * Part 2: clicking opens real Notes view and joins real-time room.
 */
export default function CandidatesList() {
  const [candidates, setCandidates] = useState([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({ name: "", email: "" });
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await api.get("/candidates");
    setCandidates(res.data || []);
  }

  useEffect(() => { load(); }, []);

  async function createCandidate(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim()
      };
      const res = await api.post("/candidates", payload);
      setCandidates((list)=>[res.data, ...list]);
      setForm({ name: "", email: "" });
    } finally {
      setBusy(false);
    }
  }

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(filter.toLowerCase()) ||
    c.email.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <CardTitle>Candidates</CardTitle>
          <div className="w-60">
            <Input placeholder="Search…" value={filter} onChange={(e)=>setFilter(e.target.value)} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={createCandidate} className="grid sm:grid-cols-3 gap-3 mb-5">
          <Input required placeholder="Full name" value={form.name} onChange={(e)=>setForm({ ...form, name: e.target.value })} />
          <Input required type="email" placeholder="Email" value={form.email} onChange={(e)=>setForm({ ...form, email: e.target.value })} />
          <Button disabled={busy} type="submit">{busy ? "Adding…" : "Add candidate"}</Button>
        </form>

        <div className="divide-y">
          {filtered.map(c => (
            <div key={c._id} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-sm text-muted-foreground">{c.email}</div>
              </div>
              {/* Part 2: Link to notes page */}
              <Button as="a" href={`/dashboard/candidate/${c._id}`} variant="secondary">Open Notes</Button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-sm text-muted-foreground py-6">No candidates found.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
