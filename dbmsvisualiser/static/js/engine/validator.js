import { parseFDs } from "./parser.js";

export function validateInput(rawAttributes, rawFDs) {
  const errors = [];

  if (typeof rawAttributes !== "string" || !rawAttributes.trim()) {
    return {
      valid: false,
      errors: ["Enter the relation attributes as a comma-separated list."],
      attributes: new Set(),
      fds: []
    };
  }

  const attributeList = rawAttributes.split(",").map(attribute => attribute.trim());
  const attributes = new Set();
  const normalizedAttributes = new Set();

  for (const attribute of attributeList) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(attribute)) {
      errors.push(`Invalid attribute name: ${attribute || "(empty)"}`);
      continue;
    }

    const normalized = attribute.toLocaleUpperCase();
    if (normalizedAttributes.has(normalized)) {
      errors.push(`Duplicate attribute detected: ${attribute}`);
      continue;
    }
    normalizedAttributes.add(normalized);
    attributes.add(attribute);
  }

  if (attributes.size > 16) {
    errors.push("Enter no more than 16 attributes so the exact analysis stays responsive.");
  }

  let fds = [];
  if (typeof rawFDs !== "string") {
    errors.push("Functional dependencies must be entered as text.");
  } else {
    try {
      fds = parseFDs(rawFDs, attributes);
      for (const fd of fds) {
        for (const attribute of [...fd.left, ...fd.right]) {
          if (!normalizedAttributes.has(attribute.toLocaleUpperCase())) {
            errors.push(`FD uses undefined attribute '${attribute}'.`);
          }
        }
      }
    } catch (error) {
      errors.push(error.message);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    attributes,
    fds
  };
}
