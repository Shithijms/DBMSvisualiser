import { canonicalCover } from "../engine/canonicalCover.js";
import { validateInput } from "../engine/validator.js";
import { renderErrors } from "../ui/renderErrors.js";

export function prepareToolOutput() {
  const output = document.getElementById("tool-output");
  output.replaceChildren();
  return output;
}

export function restoreSchemaDraft() {
  const rawAttributes = sessionStorage.getItem("dbmsvisualiser.attributes");
  const rawFDs = sessionStorage.getItem("dbmsvisualiser.fds");
  if (rawAttributes === null && rawFDs === null) {
    return false;
  }

  if (rawAttributes !== null) {
    document.getElementById("attributes").value = rawAttributes;
    sessionStorage.removeItem("dbmsvisualiser.attributes");
  }
  if (rawFDs !== null) {
    document.getElementById("fds").value = rawFDs;
    sessionStorage.removeItem("dbmsvisualiser.fds");
  }
  return true;
}

export function readSchema(output) {
  const rawAttributes = document.getElementById("attributes").value;
  const rawFDs = document.getElementById("fds").value;
  const validation = validateInput(rawAttributes, rawFDs);

  if (!validation.valid) {
    renderErrors(validation.errors, output);
    return null;
  }

  return {
    attributes: validation.attributes,
    fds: canonicalCover(validation.fds),
    rawAttributes,
    rawFDs
  };
}

export function appendContinueLink(container, rawAttributes, rawFDs) {
  appendToolRouteLink(
    container,
    "/normalization",
    "Continue in Normalization Visualiser",
    rawAttributes,
    rawFDs
  );
}

export function appendToolRouteLink(
  container,
  route,
  label,
  rawAttributes,
  rawFDs,
  buttonClass = "button button-primary"
) {
  const wrapper = document.createElement("div");
  wrapper.className = "tool-continue";
  const link = document.createElement("a");
  link.className = buttonClass;
  link.href = route;
  link.textContent = label;
  link.addEventListener("click", () => {
    sessionStorage.setItem("dbmsvisualiser.attributes", rawAttributes);
    sessionStorage.setItem("dbmsvisualiser.fds", rawFDs);
  });
  wrapper.appendChild(link);
  container.appendChild(wrapper);
}

export function showToolError(output, message) {
  renderErrors([message], output);
}

export function appendToolCard(titleText, container) {
  const card = document.createElement("section");
  card.className = "tool-output-card";
  const title = document.createElement("h3");
  title.className = "tool-output-title";
  title.textContent = titleText;
  card.appendChild(title);
  container.appendChild(card);
  return card;
}

export function appendAttributeChips(attributes, container, added = new Set()) {
  const chips = document.createElement("div");
  chips.className = "closure-chips";
  attributes.forEach(attribute => {
    const chip = document.createElement("span");
    chip.className = `closure-chip${added.has(attribute) ? " is-new" : ""}`;
    chip.textContent = attribute;
    chips.appendChild(chip);
  });
  container.appendChild(chips);
}
