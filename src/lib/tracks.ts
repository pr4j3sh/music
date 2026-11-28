/**
 * Track discovery.
 *
 * Drop a folder into `src/tracks/<slug>/` containing:
 *   index.js   — the Strudel code (required)
 *   meta.json  — { title?, author?, description?, tags? } (optional)
 *   media/     — any samples, importable in code as assets (optional)
 *
 * ...and it shows up in the app automatically. No manifest to edit.
 */

export interface TrackMeta {
  title?: string;
  author?: string;
  description?: string;
  tags?: string[];
}

export interface Track {
  slug: string;
  /** File name as it reads in the code pane header, e.g. "still-dre/index.js" */
  fileName: string;
  title: string;
  author: string;
  description: string;
  tags: string[];
  code: string;
  /** filename -> bundled asset url, for tracks that load local samples */
  media: Record<string, string>;
}

function prettifySlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const codeModules = import.meta.glob('../tracks/*/index.js', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const metaModules = import.meta.glob('../tracks/*/meta.json', {
  eager: true,
  import: 'default',
}) as Record<string, TrackMeta>;

const mediaModules = import.meta.glob('../tracks/*/media/*', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function slugFromPath(path: string): string | null {
  const match = path.match(/\.\.\/tracks\/([^/]+)\//);
  return match ? match[1] : null;
}

function buildTracks(): Track[] {
  const mediaBySlug = new Map<string, Record<string, string>>();
  for (const [path, url] of Object.entries(mediaModules)) {
    const slug = slugFromPath(path);
    if (!slug) continue;
    const fileName = path.split('/').pop() ?? path;
    if (!mediaBySlug.has(slug)) mediaBySlug.set(slug, {});
    mediaBySlug.get(slug)![fileName] = url;
  }

  const tracks: Track[] = [];
  for (const [path, code] of Object.entries(codeModules)) {
    const slug = slugFromPath(path);
    if (!slug) continue;
    const metaPath = `../tracks/${slug}/meta.json`;
    const meta = metaModules[metaPath] ?? {};
    tracks.push({
      slug,
      fileName: `${slug}/index.js`,
      title: meta.title?.trim() || prettifySlug(slug),
      author: meta.author?.trim() || 'unknown',
      description: meta.description?.trim() || '',
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      code: code.trim(),
      media: mediaBySlug.get(slug) ?? {},
    });
  }

  // Stable, human-friendly order: alphabetical by title.
  return tracks.sort((a, b) => a.title.localeCompare(b.title));
}

export const tracks: Track[] = buildTracks();
