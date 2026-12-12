import { findCandidateKeys } from "../engine/candidateKeys.js";
import { classifyFDs } from "../engine/fdClassifier.js";
import { parseFDs } from "../engine/parser.js";
import { renderErrors } from "../ui/renderErrors.js";
import {
  appendContinueLink,
  appendToolCard,
  prepareToolOutput,
  readSchema,
  showToolError
} from "./toolHelpers.js";

function formatFD(fd) {
  return `${[...fd.left].join(", ")} -> ${[...fd.right].join(", ")}`;
}

function appendDependencyTokens(attributes, className, container) {
  const side = document.createElement("div");
  side.className = `dependency-side ${className}`;
  attributes.forEach(attribute => {
    const chip = document.createElement("span");
    chip.className = "fd-attribute";
    chip.textContent = attribute;
    side.appendChild(chip);
  });
  container.appendChild(side);
}

function getExplanation(classification, candidateKeys) {
  if (!classification.isImplied) {
    return "This dependency does not follow from the relation dependencies entered above.";
  }
  if (classification.type === "partial") {
    const key = candidateKeys.find(
      candidate =>
        classification.left.size < candidate.size &&
        [...classification.left].every(attribute => candidate.has(attribute))
    );
    if (classification.isPrimeDependent) {
      return `It is part of candidate key {${[...key].join(", ")}}, but the dependent attribute is prime, so this alone does not violate 2NF.`;
    }
    return `Its determinant is only part of candidate key {${[...key].join(", ")}}.`;
  }
  if (classification.type === "transitive") {
    return "A non-prime attribute depends on a determinant that is not a superkey.";
  }
  if (classification.bcnfViolation) {
    return "The dependent attribute is prime, so 3NF permits this dependency; BCNF still requires a superkey determinant.";
  }
  return classification.isFull
    ? "No proper subset of the determinant determines this attribute."
    : "A smaller determinant also determines this attribute.";
}

function renderClassification(classification, candidateKeys, container) {
  const card = appendToolCard(formatFD(classification), container);
  const equation = document.createElement("div");
  equation.className = "dependency-equation";
  appendDependencyTokens(classification.left, "determinant-side", equation);
  const arrow = document.createElement("span");
  arrow.className = "dependency-arrow";
  arrow.setAttribute("aria-label", "determines");
  arrow.textContent = "\u2192";
  equation.appendChild(arrow);
  appendDependencyTokens(classification.right, "dependent-side", equation);
  card.appendChild(equation);

  const result = document.createElement("div");
  result.className = "dependency-classification";
  const type = document.createElement("span");
  type.className = `fd-classification type-${classification.type}`;
  type.textContent =
    classification.type === "not-implied"
      ? "Not implied"
      : `${classification.type} dependency`;
  result.appendChild(type);
  if (classification.bcnfViolation) {
    const bcnf = document.createElement("span");
    bcnf.className = "fd-classification type-bcnf";
    bcnf.textContent = "BCNF violation";
    result.appendChild(bcnf);
  }
  card.appendChild(result);

  const explanation = document.createElement("p");
  explanation.className = "dependency-explanation";
  explanation.textContent = getExplanation(classification, candidateKeys);
  card.appendChild(explanation);
}

function runDependencyAnalysis() {
  const output = prepareToolOutput();
  const schema = readSchema(output);
  if (!schema) {
    return;
  }

  let targetFDs;
  try {
    targetFDs = parseFDs(
      document.getElementById("target-fd").value,
      schema.attributes
    );
  } catch (error) {
    showToolError(output, error.message);
    return;
  }

  if (targetFDs.length === 0) {
    showToolError(output, "Enter a functional dependency to classify.");
    return;
  }

  const undefinedAttributes = targetFDs.flatMap(fd =>
    [...fd.left, ...fd.right].filter(
      attribute => !schema.attributes.has(attribute)
    )
  );
  if (undefinedAttributes.length > 0) {
    renderErrors(
      [...new Set(undefinedAttributes)].map(
        attribute => `Target dependency uses undefined attribute '${attribute}'.`
      ),
      output
    );
    return;
  }

  const keys = findCandidateKeys(schema.fds, schema.attributes);
  const classifications = classifyFDs(
    targetFDs,
    keys,
    schema.attributes,
    schema.fds
  );

  const heading = document.createElement("h2");
  heading.className = "tool-output-title";
  heading.textContent = "Dependency classification";
  output.appendChild(heading);
  classifications.forEach(classification =>
    renderClassification(classification, keys, output)
  );
  appendContinueLink(output, schema.rawAttributes, schema.rawFDs);
}

document
  .getElementById("analyze-tool")
  .addEventListener("click", runDependencyAnalysis);
