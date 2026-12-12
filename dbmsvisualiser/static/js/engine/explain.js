function formatAttributes(attributes) {
  return [...attributes].join(", ");
}

export function explainStep(step) {
  const relation = formatAttributes(step.relationAttrs);
  const determinant = formatAttributes(step.violatingFD.left);
  const dependent = formatAttributes(step.violatingFD.right);
  const relationOne = formatAttributes(step.resultRelations[0].attributes);
  const relationTwo = formatAttributes(step.resultRelations[1].attributes);

  return {
    title: "BCNF violation",
    reason: `In R(${relation}), ${determinant} -> ${dependent} holds, but ${determinant} is not a superkey.`,
    action: `Decompose R(${relation}) into R1(${relationOne}) and R2(${relationTwo}). The shared determinant makes this decomposition lossless.`
  };
}
