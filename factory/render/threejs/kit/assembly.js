// Each step owns a mounting group. Animate its children for working motion.
export function createAssembly(steps, parts) {
  const used = new Set();
  const tracks = steps.map(({part, times}) => {
    const {node, from, turn = 0} = parts?.[part] ?? {};
    if (!node?.isGroup || !node.parent || used.has(node) ||
        !Array.isArray(from) || from.length !== 3 || !from.every(Number.isFinite) ||
        !from.some(Boolean) || !Number.isFinite(turn)) {
      throw new Error('Missing or invalid mounting group for ' + part);
    }
    used.add(node);
    const [problem, change, retest] = times;
    const half = Math.min(.65, (change-problem)*.75, (retest-change)*.75);
    const end = change + half;
    return {node, part, from, turn, position:node.position.clone(), angle:node.rotation.y,
      start:change-half, end};
  });
  return time => {
    const visible = [];
    for (const {node, part, from, turn, position, angle, start, end} of tracks) {
      const t = Math.max(0, Math.min(1,(time-start)/(end-start)));
      const remaining = 1 - t*t*t*(10+t*(-15+6*t));
      node.visible = time >= start;
      node.position.copy(position);
      node.position.x += remaining*from[0];
      node.position.y += remaining*from[1];
      node.position.z += remaining*from[2];
      node.rotation.y = angle + remaining*turn;
      if (node.visible) visible.push(part);
    }
    return visible;
  };
}
