import { canonicalCover } from "./canonicalCover.js";
import { closure } from "./closure.js";
import { findCandidateKeys } from "./candidateKeys.js";
import { classifyFDs } from "./fdClassifier.js";
import { analyzeRelation } from "./normalization.js";
import { normalizeToBCNF } from "./bcnf.js";

export function analyzeSchema(relationAttributes, inputFDs) {
  const attributes = new Set(relationAttributes);
  const minimalCover = canonicalCover(inputFDs);
  const closureResults = minimalCover.map(fd => ({
    fd,
    closure: closure(fd.left, minimalCover)
  }));
  const candidateKeys = findCandidateKeys(minimalCover, attributes);
  const primeAttributes = new Set(candidateKeys.flatMap(key => [...key]));
  const classifiedFDs = classifyFDs(
    minimalCover,
    candidateKeys,
    attributes,
    minimalCover
  );
  const normalForms = analyzeRelation(
    attributes,
    minimalCover,
    candidateKeys
  );
  const decomposition = normalizeToBCNF(attributes, minimalCover);

  return {
    attributes,
    minimalCover,
    closureResults,
    candidateKeys,
    primeAttributes,
    classifiedFDs,
    normalForms,
    decomposition
  };
}
