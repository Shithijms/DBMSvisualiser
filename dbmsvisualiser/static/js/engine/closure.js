function calculateClosure(attributes, fds, trace = null) {
  const result = new Set(attributes);

  if (trace) {
    trace.push({
      fd: null,
      added: new Set(result),
      attributes: new Set(result)
    });
  }

  let changed = true;
  while (changed) {
    changed = false;

    for (const fd of fds) {
      const applicable = [...fd.left].every(attribute =>
        result.has(attribute)
      );
      if (!applicable) {
        continue;
      }

      const added = new Set(
        [...fd.right].filter(attribute => !result.has(attribute))
      );
      if (added.size === 0) {
        continue;
      }

      added.forEach(attribute => result.add(attribute));
      changed = true;
      if (trace) {
        trace.push({
          fd,
          added,
          attributes: new Set(result)
        });
      }
    }
  }

  return result;
}

export function closure(attributes, fds) {
  return calculateClosure(attributes, fds);
}

export function closureWithSteps(attributes, fds) {
  const steps = [];
  const result = calculateClosure(attributes, fds, steps);
  return { closure: result, steps };
}
