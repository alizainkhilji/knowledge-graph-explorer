export function parseNote(id, text) {
  const titleMatch = text.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : id;
  const wikiLinks = [...text.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)].map(m => m[1].trim());
  const mdLinks = [...text.matchAll(/\[[^\]]*\]\(([^)]+\.md)\)/g)]
    .map(m => m[1].replace(/\.md$/, "").split("/").pop());
  const tags = [...text.matchAll(/(?:^|\s)#([A-Za-z0-9_-]+)/g)].map(m => m[1].toLowerCase());
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length > 2);
  return { id, title, links: [...new Set([...wikiLinks, ...mdLinks])], tags: [...new Set(tags)], words, text };
}
export function buildGraph(notes) {
  const byTitle = new Map(), byId = new Map();
  for (const n of notes) { byTitle.set(n.title.toLowerCase(), n.id); byId.set(n.id.toLowerCase(), n.id); }
  const edges = [], backlinks = new Map(notes.map(n => [n.id, []]));
  const unresolved = [];
  for (const note of notes) {
    for (const link of note.links) {
      const target = byTitle.get(link.toLowerCase()) ?? byId.get(link.toLowerCase());
      if (!target) { unresolved.push({ from: note.id, link }); continue; }
      if (target === note.id) continue;
      edges.push({ source: note.id, target });
      backlinks.get(target).push(note.id);
    }
  }
  const degree = new Map(notes.map(n => [n.id, 0]));
  for (const e of edges) { degree.set(e.source, degree.get(e.source) + 1); degree.set(e.target, degree.get(e.target) + 1); }
  return { nodes: notes.map(n => ({ id: n.id, title: n.title, tags: n.tags, degree: degree.get(n.id) })),
           edges, backlinks, unresolved };
}
export function shortestPath(graph, from, to) {
  const adjacency = new Map(graph.nodes.map(n => [n.id, []]));
  for (const e of graph.edges) { adjacency.get(e.source)?.push(e.target); adjacency.get(e.target)?.push(e.source); }
  const queue = [[from]], seen = new Set([from]);
  while (queue.length) {
    const path = queue.shift(), last = path.at(-1);
    if (last === to) return path;
    for (const next of adjacency.get(last) ?? [])
      if (!seen.has(next)) { seen.add(next); queue.push([...path, next]); }
  }
  return null;
}
export function pageRank(graph, damping = 0.85, iterations = 50) {
  const ids = graph.nodes.map(n => n.id);
  const out = new Map(ids.map(id => [id, []]));
  for (const e of graph.edges) out.get(e.source)?.push(e.target);
  let rank = new Map(ids.map(id => [id, 1 / ids.length]));
  for (let i = 0; i < iterations; i++) {
    const next = new Map(ids.map(id => [id, (1 - damping) / ids.length]));
    for (const id of ids) {
      const targets = out.get(id);
      if (targets.length === 0) { for (const t of ids) next.set(t, next.get(t) + damping * rank.get(id) / ids.length); }
      else for (const t of targets) next.set(t, next.get(t) + damping * rank.get(id) / targets.length);
    }
    rank = next;
  }
  return [...rank.entries()].map(([id, score]) => ({ id, score })).sort((a,b) => b.score - a.score);
}
