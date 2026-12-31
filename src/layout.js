// Force-directed layout written from scratch: Coulomb repulsion between all
// nodes, Hooke springs along edges, velocity damping and centering gravity.
export function createLayout(nodes, edges, options = {}) {
  const { width = 900, height = 600, repulsion = 9000, springLength = 120,
          springStrength = 0.02, damping = 0.85, gravity = 0.01 } = options;
  const state = new Map(nodes.map((n, i) => {
    const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2;
    return [n.id, { ...n, x: width/2 + Math.cos(angle) * 180, y: height/2 + Math.sin(angle) * 140, vx: 0, vy: 0 }];
  }));
  const links = edges.filter(e => state.has(e.source) && state.has(e.target));
  function step() {
    const list = [...state.values()];
    for (const a of list) for (const b of list) {
      if (a === b) continue;
      let dx = a.x - b.x, dy = a.y - b.y;
      let distSq = dx*dx + dy*dy;
      if (distSq < 1) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; distSq = 1; }
      const force = repulsion / distSq, dist = Math.sqrt(distSq);
      a.vx += (dx / dist) * force * 0.01; a.vy += (dy / dist) * force * 0.01;
    }
    for (const e of links) {
      const a = state.get(e.source), b = state.get(e.target);
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const force = (dist - springLength) * springStrength;
      a.vx += (dx / dist) * force; a.vy += (dy / dist) * force;
      b.vx -= (dx / dist) * force; b.vy -= (dy / dist) * force;
    }
    let energy = 0;
    for (const n of list) {
      n.vx = (n.vx + (width/2 - n.x) * gravity * 0.01) * damping;
      n.vy = (n.vy + (height/2 - n.y) * gravity * 0.01) * damping;
      n.x += n.vx; n.y += n.vy;
      energy += Math.abs(n.vx) + Math.abs(n.vy);
    }
    return energy;
  }
  function run(iterations = 300) { let e = Infinity;
    for (let i = 0; i < iterations && e > 0.01; i++) e = step();
    return [...state.values()]; }
  return { step, run, nodes: () => [...state.values()], edges: links };
}
