import { closure } from "./closure.js";
import { getAttributeSubsets } from "./attributeSets.js";

function getAllAttributes(fds) {
  const attributes = new Set();
  for (const fd of fds) {
    fd.left.forEach(attribute => attributes.add(attribute));
    fd.right.forEach(attribute => attributes.add(attribute));
  }
  return attributes;
}

export function findCandidateKeys(fds, allAttributes = getAllAttributes(fds)) {
  const attributes = new Set(allAttributes);
  const keys = [];

  for (const subset of getAttributeSubsets(attributes)) {
    if (keys.some(key => [...key].every(attribute => subset.has(attribute)))) {
      continue;
    }

    const determined = closure(subset, fds);
    if ([...attributes].every(attribute => determined.has(attribute))) {
      keys.push(subset);
    }
  }

  return keys;
}
