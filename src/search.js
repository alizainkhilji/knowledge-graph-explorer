const STOP = new Set("the and for with that this from are was were has have had not but all can her his its one our out you your".split(" "));
export class TfIdfIndex {
  constructor(notes) {
    this.docs = new Map(); this.df = new Map();
    for (const note of notes) {
      const tf = new Map();
      for (const word of note.words) if (!STOP.has(word)) tf.set(word, (tf.get(word) ?? 0) + 1);
      this.docs.set(note.id, { title: note.title, tf, length: note.words.length || 1 });
      for (const word of tf.keys()) this.df.set(word, (this.df.get(word) ?? 0) + 1);
    }
    this.total = notes.length;
  }
  idf(word) { return Math.log(1 + this.total / (1 + (this.df.get(word) ?? 0))); }
  vector(tf, length) { const v = new Map();
    for (const [word, count] of tf) v.set(word, (count / length) * this.idf(word));
    return v; }
  search(query, limit = 10) {
    const qtf = new Map();
    for (const word of query.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w)))
      qtf.set(word, (qtf.get(word) ?? 0) + 1);
    const qv = this.vector(qtf, Math.max(1, [...qtf.values()].reduce((a,b)=>a+b,0)));
    const qNorm = Math.sqrt([...qv.values()].reduce((a,b)=>a+b*b,0)) || 1;
    const results = [];
    for (const [id, doc] of this.docs) {
      const dv = this.vector(doc.tf, doc.length);
      let dot = 0; for (const [word, weight] of qv) dot += weight * (dv.get(word) ?? 0);
      const dNorm = Math.sqrt([...dv.values()].reduce((a,b)=>a+b*b,0)) || 1;
      const score = dot / (qNorm * dNorm);
      if (score > 0) results.push({ id, title: doc.title, score });
    }
    return results.sort((a,b) => b.score - a.score).slice(0, limit);
  }
  related(id, limit = 5) {
    const doc = this.docs.get(id); if (!doc) return [];
    const topTerms = [...doc.tf.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([w])=>w).join(" ");
    return this.search(topTerms, limit + 1).filter(r => r.id !== id).slice(0, limit);
  }
}
