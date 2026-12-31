# Knowledge Graph Explorer

Turn Markdown notes into an interactive knowledge graph — with the graph algorithms, search ranking and physics layout all **written from scratch**, no libraries.

## Features

- **Markdown parsing** — `[[wiki links]]`, standard `.md` links, `#tags`, titles, unresolved-link reporting
- **Graph engine** — edges, backlinks, node degree, BFS shortest path between any two notes
- **PageRank** — find the most important notes in your vault, dangling-node handling included
- **TF-IDF search** — inverted index, cosine similarity ranking, related-note suggestions
- **Force-directed layout from scratch** — Coulomb repulsion, Hooke springs, damping, centering gravity; settles smoothly and supports dragging
- **Interactive canvas UI** — drag nodes, scroll to zoom, click for backlinks, live search highlighting

## Quick start

```bash
npm test        # algorithm test suite
npm run demo    # PageRank, path finding, search and layout on sample notes
npx serve .     # then open /public/ for the interactive graph
```

## Usage

```js
import { parseNote, buildGraph, pageRank, TfIdfIndex } from "./src/index.js";

const notes = files.map(([id, text]) => parseNote(id, text));
const graph = buildGraph(notes);
console.log(pageRank(graph).slice(0, 5));
console.log(new TfIdfIndex(notes).search("graph ranking"));
```

## Architecture

| File | Role |
|---|---|
| `src/markdown.js` | Note parsing, graph building, BFS path, PageRank |
| `src/search.js` | TF-IDF inverted index with cosine similarity |
| `src/layout.js` | Physics simulation: repulsion + springs + damping |
| `public/index.html` | Canvas UI with drag, zoom and search highlight |

## Author

**Ali Zain** — Developer from Burewala, Pakistan

- Portfolio: https://alizain.indevs.in
- WhatsApp: https://wa.me/923035559246

For websites, web applications or custom software, contact on WhatsApp. Text and voice notes are both welcome.

## License

MIT — see [LICENSE](LICENSE).
