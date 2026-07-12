// Uses thum.io's free screenshot service - no API key, no storage needed.
// It renders a live screenshot of the given URL on the fly.
export function screenshotUrl(targetUrl: string) {
  // thum.io expects the target URL appended as plain text, not percent-encoded
  // (an encoded slash in the path triggers a 400 from its backend).
  return `https://image.thum.io/get/width/800/crop/600/${targetUrl}`;
}

export type Project = {
  id: string;
  slug: string;
  name: string;
  url: string;
  description: string;
  team: string;
  tags: string[];
  status: "pending" | "approved" | "declined";
  submitted_by: string;
  reviewer_notes: string;
  created_at: string;
};

// Turns "My Cool App!" into "my-cool-app". Adds a short random suffix
// so two projects with the same name don't collide.
export function slugify(name: string) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "project"}-${suffix}`;
}
