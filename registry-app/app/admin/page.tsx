"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/lib/utils";

export default function AdminPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [filter, setFilter] = useState<"pending" | "approved" | "declined" | "all">(
    "pending"
  );
  const supabase = createClient();

  async function load() {
    const res = await fetch("/api/admin/projects");
    if (res.status === 403) {
      setAuthorized(false);
      return;
    }
    setAuthorized(true);
    const data = await res.json();
    setProjects(data.projects ?? []);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        window.location.href = "/login";
        return;
      }
      load();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateStatus(id: string, status: "approved" | "declined") {
    await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  if (authorized === null) return null;

  if (authorized === false) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center">
        <h1 className="mb-2 text-xl font-semibold">Not authorized</h1>
        <p className="text-neutral-600">
          This page is only available to admins. Ask the professor to add your
          email to <code className="rounded bg-neutral-100 px-1">ADMIN_EMAILS</code>.
        </p>
      </div>
    );
  }

  const filtered = (projects ?? []).filter(
    (p) => filter === "all" || p.status === filter
  );

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Review queue</h1>
      <div className="mb-6 flex gap-2">
        {(["pending", "approved", "declined", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs capitalize ${
              filter === f ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {projects === null ? (
        <p className="text-neutral-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-neutral-500">Nothing here.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{p.name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      p.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : p.status === "declined"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  {p.url}
                </a>
                <p className="mt-1 text-sm text-neutral-600">{p.description}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {p.team} · submitted by {p.submitted_by}
                </p>
              </div>
              {p.status !== "approved" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(p.id, "approved")}
                    className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateStatus(p.id, "declined")}
                    className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
                  >
                    Decline
                  </button>
                </div>
              )}
              {p.status === "approved" && (
                <button
                  onClick={() => updateStatus(p.id, "declined")}
                  className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
