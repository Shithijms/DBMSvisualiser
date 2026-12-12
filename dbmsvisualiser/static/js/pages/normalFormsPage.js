import { analyzeSchema } from "../engine/pipeline.js";
import { renderNFBadge } from "../ui/renderBadge.js";
import { renderNormalFormLadder } from "../ui/renderNormalFormLadder.js";
import {
  appendContinueLink,
  prepareToolOutput,
  readSchema
} from "./toolHelpers.js";

function runNormalFormCheck() {
  const output = prepareToolOutput();
  const schema = readSchema(output);
  if (!schema) {
    return;
  }

  const analysis = analyzeSchema(schema.attributes, schema.fds);
  renderNFBadge(analysis.normalForms.highest, output);
  renderNormalFormLadder(analysis.normalForms, output);
  appendContinueLink(output, schema.rawAttributes, schema.rawFDs);
}

document
  .getElementById("analyze-tool")
  .addEventListener("click", runNormalFormCheck);
