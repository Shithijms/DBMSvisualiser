import { closure } from "./closure.js";
import { findCandidateKeys } from "./candidateKeys.js";
import { getAttributeSubsets } from "./attributeSets.js";

function localClosure(attributes, relationAttributes, fds) {
  return new Set(
    [...closure(attributes, fds)].filter(attribute =>
      relationAttributes.has(attribute)
    )
  );
}

function makeViolation(left, right, reason) {
  return { left: new Set(left), right: new Set([right]), reason };
}

export function analyzeRelation(relationAttributes, fds, knownCandidateKeys) {
  const attributes = new Set(relationAttributes);
  const candidateKeys =
    knownCandidateKeys || findCandidateKeys(fds, attributes);
  const primeAttributes = new Set(candidateKeys.flatMap(key => [...key]));
  const violations = {
    secondNF: [],
    thirdNF: [],
    bcnf: []
  };

  for (const key of candidateKeys) {
    for (const determinant of getAttributeSubsets(key)) {
      if (determinant.size === key.size) {
        continue;
      }

      const determined = localClosure(determinant, attributes, fds);
      for (const dependent of determined) {
        if (!primeAttributes.has(dependent)) {
          violations.secondNF.push(
            makeViolation(
              determinant,
              dependent,
              "a non-prime attribute depends on only part of a candidate key"
            )
          );
        }
      }
    }
  }

  for (const determinant of getAttributeSubsets(attributes)) {
    const determined = localClosure(determinant, attributes, fds);
    const dependents = [...determined].filter(
      attribute => !determinant.has(attribute)
    );
    if (dependents.length === 0) {
      continue;
    }

    const isSuperkey = determined.size === attributes.size;
    if (!isSuperkey) {
      violations.bcnf.push(
        makeViolation(
          determinant,
          dependents[0],
          "the determinant is not a superkey"
        )
      );
      const nonPrime = dependents.find(attribute => !primeAttributes.has(attribute));
      if (nonPrime) {
        violations.thirdNF.push(
          makeViolation(
            determinant,
            nonPrime,
            "the determinant is not a superkey and the dependent attribute is non-prime"
          )
        );
      }
    }
  }

  const highest =
    violations.secondNF.length > 0
      ? "1NF"
      : violations.thirdNF.length > 0
        ? "2NF"
        : violations.bcnf.length > 0
          ? "3NF"
          : "BCNF";

  return {
    candidateKeys,
    primeAttributes,
    violations,
    highest
  };
}

export function highestNormalForm(relationAttributes, fds) {
  return analyzeRelation(relationAttributes, fds).highest;
}

