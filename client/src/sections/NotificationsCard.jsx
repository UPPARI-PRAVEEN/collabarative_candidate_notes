import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import api from "../lib/api";

/**
 * Global notifications = messages where the current user was @tagged.
 * Part 2 will update this in real-time and deep-link to a specific message.
 */
export default function NotificationsCard() {
  const [items, setItems] = useState([]);

  async function load() {
    const res = await api.get("/notifications");
    setItems(res.data || []);
  }

  useEffect(() => { load(); }, []);

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Notifications</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map(n => (
          <a
            key={n._id}
            href={`/dashboard/candidate/${n.candidateId}?highlight=${n.messageId}`}
            className="block p-3 border rounded-xl hover:bg-accent"
          >
            <div className="flex items-center justify-between">
              <div className="font-medium">{n.candidateName}</div>
              <Badge>@mention</Badge>
            </div>
            <div className="text-sm text-muted-foreground line-clamp-2">{n.preview}</div>
          </a>
        ))}
        {items.length === 0 && (
          <div className="text-sm text-muted-foreground">No notifications yet.</div>
        )}
      </CardContent>
    </Card>
  );
}
