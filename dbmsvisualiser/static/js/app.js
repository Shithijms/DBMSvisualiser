import { analyzeSchema } from "./engine/pipeline.js";
import { validateInput } from "./engine/validator.js";
import { renderErrors } from "./ui/renderErrors.js";
import { renderNFBadge } from "./ui/renderBadge.js";
import { renderSteps } from "./ui/renderSteps.js";
import { renderFinalRelations } from "./ui/renderFinal.js";
import { renderNormalFormLadder } from "./ui/renderNormalFormLadder.js";
import { renderCandidateKeys } from "./ui/renderCandidateKeys.js";

const attributesInput = document.getElementById("attributes");
const fdsInput = document.getElementById("fds");
const output = document.getElementById("output");

const savedAttributes = sessionStorage.getItem("dbmsvisualiser.attributes");
const savedFDs = sessionStorage.getItem("dbmsvisualiser.fds");
if (savedAttributes !== null) {
  attributesInput.value = savedAttributes;
  sessionStorage.removeItem("dbmsvisualiser.attributes");
}
if (savedFDs !== null) {
  fdsInput.value = savedFDs;
  sessionStorage.removeItem("dbmsvisualiser.fds");
}

function formatFD(fd) {
  return `${[...fd.left].join(", ")} -> ${[...fd.right].join(", ")}`;
}

function appendCanonicalCover(fds, classifiedFDs, container) {
  const section = document.createElement("section");
  section.className = "analysis-card";
  const title = document.createElement("h3");
  title.textContent = "Minimal cover";
  section.appendChild(title);

  const list = document.createElement("div");
  list.className = "fd-visual-list";
  if (fds.length === 0) {
    const item = document.createElement("div");
    item.className = "fd-visual-row";
    item.textContent = "No non-trivial dependencies.";
    list.appendChild(item);
  } else {
    fds.forEach(fd => {
      const item = document.createElement("div");
      item.className = "fd-visual-row";

      const left = document.createElement("div");
      left.className = "dependency-side determinant-side";
      [...fd.left].forEach(attribute => {
        const chip = document.createElement("span");
        chip.className = "fd-attribute";
        chip.textContent = attribute;
        left.appendChild(chip);
      });

      const arrow = document.createElement("span");
      arrow.className = "dependency-arrow";
      arrow.setAttribute("aria-label", "determines");
      arrow.textContent = "\u2192";

      const right = document.createElement("div");
      right.className = "dependency-side dependent-side";
      [...fd.right].forEach(attribute => {
        const chip = document.createElement("span");
        chip.className = "fd-attribute";
        chip.textContent = attribute;
        right.appendChild(chip);
      });
      item.append(left, arrow, right);

      const classification = classifiedFDs.find(
        candidate =>
          candidate.left.size === fd.left.size &&
          [...fd.left].every(attribute => candidate.left.has(attribute)) &&
          candidate.right.size === fd.right.size &&
          [...fd.right].every(attribute => candidate.right.has(attribute))
      );
      if (classification) {
        const badges = document.createElement("div");
        badges.className = "fd-classification-list";
        const type = document.createElement("span");
        type.className = `fd-classification type-${classification.type}`;
        type.textContent = classification.type;
        badges.appendChild(type);
        if (classification.bcnfViolation) {
          const bcnf = document.createElement("span");
          bcnf.className = "fd-classification type-bcnf";
          bcnf.textContent = "BCNF violation";
          badges.appendChild(bcnf);
        }
        item.appendChild(badges);
      }

      list.appendChild(item);
    });
  }
  section.appendChild(list);
  container.appendChild(section);
}

function runAnalysis() {
  output.replaceChildren();

  const validation = validateInput(attributesInput.value, fdsInput.value);
  if (!validation.valid) {
    document.getElementById("results-title").textContent =
      "Input needs attention";
    renderErrors(validation.errors, output);
    return;
  }

  const analysis = analyzeSchema(validation.attributes, validation.fds);
  document.getElementById("results-title").textContent = "Analysis complete";
  renderNFBadge(analysis.normalForms.highest, output);
  renderNormalFormLadder(analysis.normalForms, output);
  renderSteps(analysis.decomposition.steps, output);
  renderFinalRelations(analysis.decomposition.finalRelations, output);
  renderCandidateKeys(
    analysis.candidateKeys,
    analysis.primeAttributes,
    analysis.attributes,
    output
  );
  appendCanonicalCover(
    analysis.minimalCover,
    analysis.classifiedFDs,
    output
  );
}

document.getElementById("run").addEventListener("click", runAnalysis);
document.getElementById("load-example").addEventListener("click", () => {
  attributesInput.value = "StudentID, CourseID, Instructor, InstructorOffice";
  fdsInput.value =
    "StudentID, CourseID -> Instructor\nInstructor -> InstructorOffice";
  runAnalysis();
});
document.getElementById("clear").addEventListener("click", () => {
  attributesInput.value = "";
  fdsInput.value = "";
  output.replaceChildren();
  document.getElementById("results-title").textContent =
    "Your results will appear here";
  attributesInput.focus();
});

if (savedAttributes !== null || savedFDs !== null) {
  runAnalysis();
}
