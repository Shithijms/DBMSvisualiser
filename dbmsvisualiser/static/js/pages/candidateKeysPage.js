import { findCandidateKeys } from "../engine/candidateKeys.js";
import { renderCandidateKeys } from "../ui/renderCandidateKeys.js";
import {
  appendContinueLink,
  prepareToolOutput,
  readSchema,
  restoreSchemaDraft
} from "./toolHelpers.js";

function runCandidateKeyAnalysis() {
  const output = prepareToolOutput();
  const schema = readSchema(output);
  if (!schema) {
    return;
  }

  const candidateKeys = findCandidateKeys(schema.fds, schema.attributes);
  const primeAttributes = new Set(
    candidateKeys.flatMap(key => [...key])
  );
  renderCandidateKeys(
    candidateKeys,
    primeAttributes,
    schema.attributes,
    output
  );
  appendContinueLink(output, schema.rawAttributes, schema.rawFDs);
}

document
  .getElementById("analyze-tool")
  .addEventListener("click", runCandidateKeyAnalysis);

if (restoreSchemaDraft()) {
  runCandidateKeyAnalysis();
}
