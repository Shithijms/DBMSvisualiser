import assert from "node:assert/strict";
import test from "node:test";
import { canonicalCover } from "./canonicalCover.js";
import { normalizeToBCNF } from "./bcnf.js";
import { analyzeRelation } from "./normalization.js";
import { closureWithSteps } from "./closure.js";
import { classifyFDs } from "./fdClassifier.js";
import { analyzeSchema } from "./pipeline.js";
import { validateInput } from "./validator.js";

function prepare(attributes, dependencies) {
  const validated = validateInput(attributes, dependencies);
  assert.equal(validated.valid, true, validated.errors.join("\n"));
  return {
    attributes: validated.attributes,
    fds: canonicalCover(validated.fds)
  };
}

test("parses comma-separated multi-character attribute names", () => {
  const { fds } = prepare(
    "StudentID, CourseID, Instructor",
    "StudentID, CourseID -> Instructor"
  );

  assert.deepEqual([...fds[0].left], ["StudentID", "CourseID"]);
  assert.deepEqual([...fds[0].right], ["Instructor"]);
});

test("supports compact FDs for single-character attributes", () => {
  const { fds } = prepare("A, B, C", "AB -> C");
  assert.deepEqual([...fds[0].left], ["A", "B"]);
  assert.deepEqual([...fds[0].right], ["C"]);
});

test("reports invalid or duplicate attributes and malformed dependencies", () => {
  assert.equal(validateInput("A, a", "A -> a").valid, false);
  assert.equal(validateInput("A, B", "A B").valid, false);
  assert.equal(validateInput("A, B", "A -> C").valid, false);
});

test("classifies 1NF, 2NF, 3NF, and BCNF using derived dependencies", () => {
  const partial = prepare("A, B, C", "A, B -> C\nA -> C");
  assert.equal(analyzeRelation(partial.attributes, partial.fds).highest, "1NF");

  const transitive = prepare("A, B, C", "A -> B\nB -> C");
  assert.equal(analyzeRelation(transitive.attributes, transitive.fds).highest, "2NF");

  const threeNF = prepare("A, B, C", "A, B -> C\nC -> B");
  assert.equal(analyzeRelation(threeNF.attributes, threeNF.fds).highest, "3NF");

  const bcnf = prepare("A, B, C", "A, B -> C");
  assert.equal(analyzeRelation(bcnf.attributes, bcnf.fds).highest, "BCNF");
});

test("decomposes a BCNF violation into the expected lossless relations", () => {
  const { attributes, fds } = prepare("A, B, C", "A -> B\nC -> B");
  const result = normalizeToBCNF(attributes, fds);

  assert.equal(result.steps.length, 1);
  assert.deepEqual(
    result.finalRelations.map(relation => [...relation.attributes].sort()),
    [["B", "C"], ["A", "C"]]
  );
});

test("includes attributes absent from all dependencies when finding keys", () => {
  const { attributes, fds } = prepare("A, B, C", "A -> B");
  const analysis = analyzeRelation(attributes, fds);
  assert.deepEqual(
    analysis.candidateKeys.map(key => [...key].sort()),
    [["A", "C"]]
  );
});

test("records closure expansion steps while keeping closure results consistent", () => {
  const { attributes, fds } = prepare("A, B, C", "A -> B\nB -> C");
  const result = closureWithSteps(new Set(["A"]), fds);

  assert.deepEqual([...result.closure].sort(), ["A", "B", "C"]);
  assert.equal(result.steps.length, 3);
  assert.deepEqual([...result.steps[1].added], ["B"]);
  assert.deepEqual([...result.steps[2].added], ["C"]);
});

test("classifies partial, transitive, and BCNF-only dependencies", () => {
  const partial = prepare("A, B, C", "A, B -> C\nA -> C");
  const partialKey = analyzeRelation(partial.attributes, partial.fds).candidateKeys;
  const partialResult = classifyFDs(
    [{ left: new Set(["A"]), right: new Set(["C"]) }],
    partialKey,
    partial.attributes,
    partial.fds
  )[0];
  assert.equal(partialResult.type, "partial");
  assert.equal(partialResult.bcnfViolation, true);
  const nonFull = classifyFDs(
    [{ left: new Set(["A", "B"]), right: new Set(["C"]) }],
    partialKey,
    partial.attributes,
    partial.fds
  )[0];
  assert.equal(nonFull.isFull, false);
  assert.equal(nonFull.type, "partial");

  const transitive = prepare("A, B, C", "A -> B\nB -> C");
  const transitiveKey = analyzeRelation(transitive.attributes, transitive.fds).candidateKeys;
  const transitiveResult = classifyFDs(
    [{ left: new Set(["B"]), right: new Set(["C"]) }],
    transitiveKey,
    transitive.attributes,
    transitive.fds
  )[0];
  assert.equal(transitiveResult.type, "transitive");

  const threeNF = prepare("A, B, C", "A, B -> C\nC -> B");
  const threeNFKeys = analyzeRelation(threeNF.attributes, threeNF.fds).candidateKeys;
  const bcnfOnly = classifyFDs(
    [{ left: new Set(["C"]), right: new Set(["B"]) }],
    threeNFKeys,
    threeNF.attributes,
    threeNF.fds
  )[0];
  assert.equal(bcnfOnly.isPrimeDependent, true);
  assert.equal(bcnfOnly.bcnfViolation, true);
});

test("classifies full and non-implied target dependencies", () => {
  const { attributes, fds } = prepare("A, B, C", "A, B -> C");
  const keys = analyzeRelation(attributes, fds).candidateKeys;
  const full = classifyFDs(
    [{ left: new Set(["A", "B"]), right: new Set(["C"]) }],
    keys,
    attributes,
    fds
  )[0];
  assert.equal(full.type, "full");
  assert.equal(full.isFull, true);

  const missing = classifyFDs(
    [{ left: new Set(["A"]), right: new Set(["C"]) }],
    keys,
    attributes,
    fds
  )[0];
  assert.equal(missing.type, "not-implied");
  assert.equal(missing.isImplied, false);
});

test("runs normalization through one shared analysis pipeline", () => {
  const validated = validateInput("A, B, C", "A -> B\nB -> C");
  const result = analyzeSchema(validated.attributes, validated.fds);

  assert.deepEqual(
    result.candidateKeys.map(key => [...key]),
    [["A"]]
  );
  assert.equal(result.classifiedFDs.length, 2);
  assert.equal(result.closureResults.length, 2);
  assert.equal(result.normalForms.highest, "2NF");
  assert.equal(result.decomposition.finalRelations.length, 2);
});
