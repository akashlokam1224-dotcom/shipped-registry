"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { screenshotUrl, type Project } from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setSignedIn(true);
      fetch(`/api/projects/${params.slug}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => setProject(d.project))
        .catch(() => setProject(null));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.slug]);

  if (signedIn === null || project === undefined) return null;

  if (project === null) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center">
        <h1 className="mb-2 text-xl font-semibold">Project not found</h1>
        <p className="mb-4 text-neutral-600">
          It may not be approved yet, or the link is incorrect.
        </p>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← Back to gallery
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        ← Back to gallery
      </Link>

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={screenshotUrl(project.url)}
            alt={project.name}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">{project.name}</h1>
              <p className="mt-1 text-sm text-neutral-500">{project.team}</p>
            </div>
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
            >
              Visit live site ↗
            </a>
          </div>

          {project.description && (
            <p className="mt-4 text-neutral-700">{project.description}</p>
          )}

          {project.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-neutral-100 pt-4 text-sm text-neutral-500">
            <p>
              Live URL:{" "}
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {project.url}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
