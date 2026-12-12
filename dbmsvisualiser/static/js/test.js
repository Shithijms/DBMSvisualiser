import { parseFDs } from "./engine/parser.js";
import { closure } from "./engine/closure.js";
import { findCandidateKeys } from "./engine/candidateKeys.js";

// const fds = parseFDs(`
// A -> B,C
// B -> A
// `);

// console.log("FDs:", fds);
// console.log("Closure of A:", closure(new Set(["A"]), fds));
// console.log("Candidate Keys:", findCandidateKeys(fds));
// // `);

// console.log("FDs:", fds);
// console.log("Closure of A:", closure(new Set(["A"]), fds));
// console.log("Candidate Keys:", findCandidateKeys(fds));

import { classifyFDs } from "./engine/fdClassifier.js";

// const fds = parseFDs(`
// AB -> C
// A -> D
// D -> E
// `);

// const keys = findCandidateKeys(fds);
// console.log("Keys:", keys);

// console.log("FD Classification:");
// console.log(classifyFDs(fds, keys));

// import {
//   highestNormalForm,
//   normalize
// } from "./engine/normalization.js";

// const fds = parseFDs(`
// AB -> C
// A -> D
// D -> E
// `);

// const allAttrs = new Set(["A", "B", "C", "D", "E"]);
// const keys = findCandidateKeys(fds);
// const classified = classifyFDs(fds, keys);

// console.log("Highest NF:",
//   highestNormalForm(classified, fds, allAttrs)
// );

// console.log("Decomposition steps:",
//   normalize(allAttrs, fds, classified)
// );

import { minimalCover } from "./engine/minimalCover.js";

// const fds = parseFDs(`
// A -> BC
// B -> C
// A -> B
// `);

// console.log("Minimal cover:", minimalCover(fds));


import { normalizeToBCNF } from "./engine/bcnf.js";

// const fds = minimalCover(parseFDs(`
// A -> B
// B -> C
// `));

// const relation = new Set(["A", "B", "C"]);

// const bcnfResult = normalizeToBCNF(relation, fds);

// console.log("BCNF Result:");
// bcnfResult.forEach(r =>
//   console.log([...r.attributes])
// );
import { createStep } from "./engine/visualModel.js";

/* ---------- TEST CASE 1: CLASSIC BCNF ---------- */

console.log("=== TEST 1 ===");

const fds1 = minimalCover(parseFDs(`
A -> B
B -> C
`));

const relation1 = new Set(["A", "B", "C"]);

const result1 = normalizeToBCNF(relation1, fds1);

console.log("Final Relations:");
result1.finalRelations.forEach(r =>
  console.log([...r.attributes])
);

console.log("Steps:");
console.log(JSON.stringify(result1.steps, null, 2));

/*
Expected:
Final Relations:
[A, B]
[B, C]
*/


/* ---------- TEST CASE 2: NO BCNF VIOLATION ---------- */

console.log("\n=== TEST 2 ===");

const fds2 = minimalCover(parseFDs(`
AB -> C
`));

const relation2 = new Set(["A", "B", "C"]);

const result2 = normalizeToBCNF(relation2, fds2);

console.log("Final Relations:");
result2.finalRelations.forEach(r =>
  console.log([...r.attributes])
);

console.log("Steps:", result2.steps);

/*
Expected:
Final Relations:
[A, B, C]
Steps: []
*/


/* ---------- TEST CASE 3: TRIVIAL FD (MUST NOT SPLIT) ---------- */

console.log("\n=== TEST 3 ===");

const fds3 = minimalCover(parseFDs(`
A -> A
A -> B
`));

const relation3 = new Set(["A", "B"]);

const result3 = normalizeToBCNF(relation3, fds3);

console.log("Final Relations:");
result3.finalRelations.forEach(r =>
  console.log([...r.attributes])
);

console.log("Steps:");
console.log(JSON.stringify(result3.steps, null, 2));

/*
Expected:
Final Relations:
[A, B]
Only A -> B considered
No infinite loop
*/

