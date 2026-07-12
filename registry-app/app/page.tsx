"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { screenshotUrl, type Project } from "@/lib/utils";

export default function GalleryPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user);
      if (data.user) {
        fetch("/api/projects")
          .then((r) => r.json())
          .then((d) => setProjects(d.projects ?? []));
      }
    });
  }, [supabase]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    (projects ?? []).forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    return (projects ?? []).filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.team.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchesTag = !activeTag || p.tags.includes(activeTag);
      return matchesSearch && matchesTag;
    });
  }, [projects, search, activeTag]);

  function copyList() {
    const text = filtered
      .map((p) => `${p.name} — ${p.url} (${p.team})`)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (signedIn === null) return null;

  if (!signedIn) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <h1 className="mb-2 text-2xl font-semibold">SHIPPED</h1>
        <p className="mb-6 text-neutral-600">
          A registry of every project our teams have built and deployed.
          Log in to browse the gallery and submit your own project.
        </p>
        <a
          href="/login"
          className="inline-block rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-700"
        >
          Log in to continue
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Project Gallery</h1>
        <button
          onClick={copyList}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:bg-neutral-100"
        >
          {copied ? "Copied!" : "Copy list (name — url — team)"}
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search by name, team, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-neutral-900 focus:outline-none"
        />
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTag(null)}
              className={`rounded-full px-3 py-1 text-xs ${
                !activeTag ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
              }`}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`rounded-full px-3 py-1 text-xs ${
                  activeTag === tag
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {projects === null ? (
        <p className="text-neutral-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <p className="text-neutral-500">No approved projects yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={screenshotUrl(p.url)}
                  alt={p.name}
                  className="h-full w-full object-cover object-top transition group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-4">
                <h3 className="font-medium">{p.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-neutral-600">
                  {p.description}
                </p>
                <p className="mt-2 text-xs text-neutral-500">{p.team}</p>
                {p.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
