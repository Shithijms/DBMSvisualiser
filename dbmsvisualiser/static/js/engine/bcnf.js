import { closure } from "./closure.js";
import { getAttributeSubsets } from "./attributeSets.js";
import { createStep } from "./visualModel.js";

function difference(left, right) {
  return new Set([...left].filter(attribute => !right.has(attribute)));
}

function localClosure(attributes, relationAttributes, fds) {
  return new Set(
    [...closure(attributes, fds)].filter(attribute =>
      relationAttributes.has(attribute)
    )
  );
}

export function projectFDs(relationAttributes, fds) {
  const projected = [];
  const seen = new Set();

  for (const determinant of getAttributeSubsets(relationAttributes)) {
    const dependents = difference(
      localClosure(determinant, relationAttributes, fds),
      determinant
    );
    for (const dependent of dependents) {
      const signature = `${[...determinant].sort().join("\u0000")}->${dependent}`;
      if (!seen.has(signature)) {
        seen.add(signature);
        projected.push({
          left: new Set(determinant),
          right: new Set([dependent])
        });
      }
    }
  }

  return projected;
}

export function findBCNFViolation(relationAttributes, fds) {
  for (const determinant of getAttributeSubsets(relationAttributes)) {
    const determined = localClosure(determinant, relationAttributes, fds);
    const dependents = difference(determined, determinant);

    if (dependents.size > 0 && determined.size !== relationAttributes.size) {
      return { left: determinant, right: dependents };
    }
  }

  return null;
}

export function decomposeBCNF(relationAttributes, violatingFD) {
  const determinedOutsideLeft = difference(violatingFD.right, violatingFD.left);
  const relationOne = new Set([...violatingFD.left, ...violatingFD.right]);
  const relationTwo = difference(relationAttributes, determinedOutsideLeft);

  return [
    { attributes: relationOne },
    { attributes: relationTwo }
  ];
}

export function normalizeToBCNF(relation, fds) {
  const finalRelations = [];
  const steps = [];
  const stack = [new Set(relation)];

  while (stack.length > 0) {
    const attributes = stack.pop();
    const violation = findBCNFViolation(attributes, fds);

    if (!violation) {
      finalRelations.push({ attributes });
      continue;
    }

    const [relationOne, relationTwo] = decomposeBCNF(attributes, violation);
    steps.push(
      createStep({
        stage: "BCNF",
        relationAttrs: attributes,
        violatingFD: violation,
        resultRelations: [relationOne, relationTwo]
      })
    );

    stack.push(relationTwo.attributes);
    stack.push(relationOne.attributes);
  }

  return { finalRelations, steps };
}
