import { getViolationColor } from "./colors.js";
import { renderRelationTable } from "./renderTable.js";

function createAttributeTokens(attributes, className) {
  const group = document.createElement("div");
  group.className = className;
  attributes.forEach(attribute => {
    const token = document.createElement("span");
    token.className = "fd-attribute";
    token.textContent = attribute;
    group.appendChild(token);
  });
  return group;
}

function getSourceRoles(step) {
  const roles = new Map();
  const determinants = new Set(step.violatingFD.left);
  const dependents = new Set(step.violatingFD.right);

  step.relationAttrs.forEach(attribute => {
    if (determinants.has(attribute)) {
      roles.set(attribute, { label: "Determinant", kind: "determinant" });
    } else if (dependents.has(attribute)) {
      roles.set(attribute, { label: "Dependent", kind: "dependent" });
    }
  });
  return roles;
}

function getResultRoles(attributes, step, isFirstRelation) {
  const roles = new Map();
  const determinants = new Set(step.violatingFD.left);
  const dependents = new Set(step.violatingFD.right);

  attributes.forEach(attribute => {
    if (determinants.has(attribute)) {
      roles.set(
        attribute,
        isFirstRelation
          ? { label: "Determinant", kind: "determinant" }
          : { label: "Shared join column", kind: "shared" }
      );
    } else if (dependents.has(attribute)) {
      roles.set(attribute, { label: "Dependent", kind: "dependent" });
    }
  });
  return roles;
}

function renderStepDiagram(step) {
  const diagram = document.createElement("div");
  diagram.className = "split-diagram";

  const source = renderRelationTable(
    "Current relation",
    step.relationAttrs,
    { roles: getSourceRoles(step), badge: "Before" }
  );
  source.classList.add("source-relation");

  const connector = document.createElement("div");
  connector.className = "split-connector";
  connector.setAttribute("aria-label", "Split into two relations");
  const line = document.createElement("span");
  line.className = "connector-line";
  const arrow = document.createElement("span");
  arrow.className = "connector-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  const label = document.createElement("span");
  label.className = "connector-label";
  label.textContent = "split";
  connector.append(line, arrow, label);

  const results = document.createElement("div");
  results.className = "split-results";
  step.resultRelations.forEach((relation, index) => {
    results.appendChild(
      renderRelationTable(`R${index + 1}`, relation.attributes, {
        roles: getResultRoles(relation.attributes, step, index === 0),
        badge: "After"
      })
    );
  });

  diagram.append(source, connector, results);
  return diagram;
}

function renderDependency(step) {
  const section = document.createElement("div");
  section.className = "dependency-visual";
  const caption = document.createElement("span");
  caption.className = "dependency-caption";
  caption.textContent = "Dependency that causes this split";

  const equation = document.createElement("div");
  equation.className = "dependency-equation";
  equation.append(
    createAttributeTokens(step.violatingFD.left, "dependency-side determinant-side")
  );
  const arrow = document.createElement("span");
  arrow.className = "dependency-arrow";
  arrow.setAttribute("aria-label", "determines");
  arrow.textContent = "→";
  equation.appendChild(arrow);
  equation.append(
    createAttributeTokens(step.violatingFD.right, "dependency-side dependent-side")
  );

  section.append(caption, equation);
  return section;
}

function renderLegend() {
  const legend = document.createElement("div");
  legend.className = "attribute-legend";
  [
    ["Determinant", "determinant"],
    ["Dependent", "dependent"],
    ["Shared join column", "shared"]
  ].forEach(([label, kind]) => {
    const item = document.createElement("span");
    item.className = "legend-item";
    const dot = document.createElement("span");
    dot.className = `legend-dot role-${kind}`;
    dot.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = label;
    item.append(dot, text);
    legend.appendChild(item);
  });
  return legend;
}

export function renderSteps(steps, container) {
  const section = document.createElement("section");
  section.className = "analysis-card decomposition";
  const title = document.createElement("h3");
  title.textContent = "See the decomposition";
  section.appendChild(title);

  if (steps.length === 0) {
    const message = document.createElement("div");
    message.className = "bcnf-success";
    const mark = document.createElement("span");
    mark.className = "success-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✓";
    const text = document.createElement("span");
    text.textContent = "This relation already satisfies BCNF. No split is needed.";
    message.append(mark, text);
    section.appendChild(message);
    container.appendChild(section);
    return;
  }

  const navigator = document.createElement("div");
  navigator.className = "step-navigator";
  const previous = document.createElement("button");
  previous.type = "button";
  previous.className = "step-nav-button";
  previous.textContent = "← Previous";
  const progress = document.createElement("progress");
  progress.className = "step-progress";
  progress.max = steps.length;
  progress.value = 1;
  progress.setAttribute("aria-label", "Decomposition progress");
  const counter = document.createElement("span");
  counter.className = "step-counter";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "step-nav-button";
  next.textContent = "Next →";
  navigator.append(previous, progress, counter, next);

  const content = document.createElement("div");
  content.className = "step-content";
  let activeStep = 0;

  function showStep() {
    const step = steps[activeStep];
    content.replaceChildren();

    const heading = document.createElement("div");
    heading.className = "step-title-row";
    const label = document.createElement("span");
    label.className = "step-number";
    label.textContent = `STEP ${activeStep + 1} OF ${steps.length}`;
    const violation = document.createElement("span");
    violation.className = "step-tag";
    violation.textContent = step.stage;
    violation.style.setProperty("--step-color", getViolationColor(step.stage));
    heading.append(label, violation);

    const note = document.createElement("p");
    note.className = "diagram-note";
    note.textContent =
      "The determinant cannot identify every row in the original relation. We move its dependency into a smaller relation.";

    const diagram = renderStepDiagram(step);
    const legend = renderLegend();

    content.append(heading, renderDependency(step), diagram, legend, note);
    counter.textContent = `Step ${activeStep + 1} of ${steps.length}`;
    progress.value = activeStep + 1;
    previous.disabled = activeStep === 0;
    next.disabled = activeStep === steps.length - 1;
    previous.setAttribute("aria-label", "Show previous decomposition step");
    next.setAttribute("aria-label", "Show next decomposition step");
  }

  previous.addEventListener("click", () => {
    if (activeStep > 0) {
      activeStep -= 1;
      showStep();
    }
  });
  next.addEventListener("click", () => {
    if (activeStep < steps.length - 1) {
      activeStep += 1;
      showStep();
    }
  });

  section.append(navigator, content);
  showStep();
  container.appendChild(section);
}
