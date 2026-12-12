function resolveAttribute(token, attributes) {
  const normalized = token.trim().toLocaleUpperCase();
  return [...attributes].find(
    attribute => attribute.toLocaleUpperCase() === normalized
  );
}

function splitCompactSide(value, attributes) {
  const exactMatch = resolveAttribute(value, attributes);
  if (exactMatch) {
    return [exactMatch];
  }

  const candidates = [...attributes].sort((a, b) => b.length - a.length);
  const memo = new Map();

  function parseFrom(index) {
    if (index === value.length) {
      return [];
    }
    if (memo.has(index)) {
      return memo.get(index);
    }

    for (const candidate of candidates) {
      if (
        value.slice(index, index + candidate.length).toLocaleUpperCase() ===
        candidate.toLocaleUpperCase()
      ) {
        const remainder = parseFrom(index + candidate.length);
        if (remainder) {
          const result = [candidate, ...remainder];
          memo.set(index, result);
          return result;
        }
      }
    }

    memo.set(index, null);
    return null;
  }

  return parseFrom(0) || [value.trim()];
}

function parseSide(value, attributes) {
  const side = value.trim();
  if (!side) {
    throw new Error("Both sides of a functional dependency are required.");
  }

  const tokens = side.includes(",")
    ? side.split(",").map(token => token.trim())
    : splitCompactSide(side, attributes);

  if (tokens.some(token => !token)) {
    throw new Error(`Invalid attribute list: ${side}`);
  }

  const resolved = tokens.map(token => resolveAttribute(token, attributes) || token);
  return new Set(resolved);
}

export function parseAttributeSet(input, attributes = new Set()) {
  if (typeof input !== "string") {
    throw new Error("Attributes must be entered as text.");
  }
  return parseSide(input, attributes);
}

export function parseFDs(input, attributes = new Set()) {
  if (typeof input !== "string") {
    throw new Error("Functional dependencies must be entered as text.");
  }

  return input
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const arrowIndex = line.indexOf("->");
      if (arrowIndex < 0 || line.indexOf("->", arrowIndex + 2) >= 0) {
        throw new Error(`Invalid FD format (use exactly one ->): ${line}`);
      }

      return {
        left: parseSide(line.slice(0, arrowIndex), attributes),
        right: parseSide(line.slice(arrowIndex + 2), attributes)
      };
    });
}
