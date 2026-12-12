import { closureWithSteps } from "../engine/closure.js";
import { findCandidateKeys } from "../engine/candidateKeys.js";
import { parseAttributeSet } from "../engine/parser.js";
import { renderErrors } from "../ui/renderErrors.js";
import {
  appendAttributeChips,
  appendContinueLink,
  appendToolCard,
  appendToolRouteLink,
  prepareToolOutput,
  readSchema,
  showToolError
} from "./toolHelpers.js";

function sameSet(left, right) {
  return left.size === right.size &&
    [...left].every(attribute => right.has(attribute));
}

function runClosure() {
  const output = prepareToolOutput();
  const schema = readSchema(output);
  if (!schema) {
    return;
  }

  let target;
  try {
    target = parseAttributeSet(
      document.getElementById("closure-target").value,
      schema.attributes
    );
  } catch (error) {
    showToolError(output, error.message);
    return;
  }

  const undefinedAttributes = [...target].filter(
    attribute => !schema.attributes.has(attribute)
  );
  if (target.size === 0 || undefinedAttributes.length > 0) {
    const errors = undefinedAttributes.map(
      attribute => `Closure input uses undefined attribute '${attribute}'.`
    );
    if (target.size === 0) {
      errors.unshift("Enter at least one starting attribute.");
    }
    renderErrors(errors, output);
    return;
  }

  const result = closureWithSteps(target, schema.fds);
  const keys = findCandidateKeys(schema.fds, schema.attributes);
  const card = appendToolCard("Closure expansion", output);
  const sequence = document.createElement("div");
  sequence.className = "closure-sequence";

  result.steps.forEach((step, index) => {
    if (index > 0) {
      const arrow = document.createElement("span");
      arrow.className = "closure-step-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "\u2192";
      sequence.appendChild(arrow);
    }

    const item = document.createElement("div");
    item.className = `closure-step${index === 0 ? " is-start" : ""}`;
    const label = document.createElement("span");
    label.className = "closure-step-label";
    label.textContent = index === 0 ? "Start" : "Apply dependency";
    item.appendChild(label);

    if (step.fd) {
      const dependency = document.createElement("code");
      dependency.className = "closure-step-fd";
      dependency.textContent =
        `${[...step.fd.left].join(", ")} -> ${[...step.fd.right].join(", ")}`;
      item.appendChild(dependency);
    }
    appendAttributeChips([...step.attributes], item, step.added);
    sequence.appendChild(item);
  });
  card.appendChild(sequence);

  const key = keys.find(candidate => sameSet(candidate, target));
  const summary = document.createElement("div");
  summary.className = "closure-result";
  const closureText = document.createElement("strong");
  closureText.textContent =
    `{${[...target].join(", ")}}+ = {${[...result.closure].join(", ")}}`;
  const status = document.createElement("span");
  status.textContent = key
    ? " - this set is a candidate key."
    : result.closure.size === schema.attributes.size
      ? " - this set is a superkey, but not a candidate key."
      : " - this set is not a superkey.";
  summary.append(closureText, status);
  card.appendChild(summary);

  appendToolRouteLink(
    output,
    "/tools/candidate-keys",
    "Continue to Candidate Keys",
    schema.rawAttributes,
    schema.rawFDs,
    "button button-quiet"
  );
  appendContinueLink(output, schema.rawAttributes, schema.rawFDs);
}

document.getElementById("analyze-tool").addEventListener("click", runClosure);
