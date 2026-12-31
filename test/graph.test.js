import test from "node:test"; import assert from "node:assert/strict";
import { parseNote, buildGraph, shortestPath, pageRank, TfIdfIndex, createLayout } from "../src/index.js";
import { sampleNotes } from "../examples/notes.js";
const notes = sampleNotes.map(([id,text]) => parseNote(id,text));
const graph = buildGraph(notes);
test("parses wiki links, tags and titles", () => {
  const note = parseNote("x", "# My Note\nSee [[Other Note]] and [link](other.md) #Topic");
  assert.equal(note.title, "My Note");
  assert.ok(note.links.includes("Other Note"));
  assert.deepEqual(note.tags, ["topic"]);
});
test("builds edges and backlinks", () => {
  assert.ok(graph.edges.length >= 5);
  assert.ok(graph.backlinks.get("javascript").includes("nodejs"));
});
test("shortest path finds a route", () => {
  const path = shortestPath(graph, "javascript", "search");
  assert.equal(path[0], "javascript"); assert.equal(path.at(-1), "search");
});
test("pagerank scores sum to about 1", () => {
  const total = pageRank(graph).reduce((a,r)=>a+r.score,0);
  assert.ok(Math.abs(total - 1) < 0.01);
});
test("tf-idf search ranks relevant notes first", () => {
  const index = new TfIdfIndex(notes);
  const results = index.search("server backend applications");
  assert.ok(results.length > 0);
  assert.ok(["nodejs","databases","search"].includes(results[0].id));
});
test("layout settles to finite positions", () => {
  const placed = createLayout(graph.nodes, graph.edges).run(200);
  assert.ok(placed.every(n => Number.isFinite(n.x) && Number.isFinite(n.y)));
});
