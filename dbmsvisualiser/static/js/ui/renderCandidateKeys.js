export function renderCandidateKeys(
  candidateKeys,
  primeAttributes,
  relationAttributes,
  container
) {
  const section = document.createElement("section");
  section.className = "analysis-card";
  const title = document.createElement("h3");
  title.textContent = "Candidate keys";
  section.appendChild(title);

  const keyList = document.createElement("div");
  keyList.className = "key-list";
  candidateKeys.forEach(key => {
    const item = document.createElement("div");
    item.className = "key-card";
    const marker = document.createElement("span");
    marker.className = "key-marker";
    marker.textContent = "CANDIDATE KEY";
    const attributes = document.createElement("div");
    attributes.className = "key-attributes";
    [...key].forEach((attribute, index) => {
      if (index > 0) {
        const plus = document.createElement("span");
        plus.className = "key-plus";
        plus.textContent = "+";
        attributes.appendChild(plus);
      }
      const chip = document.createElement("span");
      chip.className = "key-attribute";
      chip.textContent = attribute;
      attributes.appendChild(chip);
    });
    item.append(marker, attributes);
    keyList.appendChild(item);
  });
  if (candidateKeys.length === 0) {
    keyList.textContent = "No candidate key was found.";
  }
  section.appendChild(keyList);

  const classes = [
    {
      label: "Prime attributes",
      detail: "Appears in at least one candidate key",
      attributes: [...relationAttributes].filter(attribute =>
        primeAttributes.has(attribute)
      ),
      kind: "prime"
    },
    {
      label: "Non-prime attributes",
      detail: "Does not appear in any candidate key",
      attributes: [...relationAttributes].filter(
        attribute => !primeAttributes.has(attribute)
      ),
      kind: "non-prime"
    }
  ];

  const attributeClasses = document.createElement("div");
  attributeClasses.className = "attribute-classifications";
  classes.forEach(attributeClass => {
    const card = document.createElement("div");
    card.className = `attribute-class-card is-${attributeClass.kind}`;
    const heading = document.createElement("strong");
    heading.textContent = attributeClass.label;
    const description = document.createElement("span");
    description.textContent = attributeClass.detail;
    const chips = document.createElement("div");
    chips.className = "key-attributes";
    attributeClass.attributes.forEach(attribute => {
      const chip = document.createElement("span");
      chip.className = "key-attribute";
      chip.textContent = attribute;
      chips.appendChild(chip);
    });
    if (attributeClass.attributes.length === 0) {
      const empty = document.createElement("span");
      empty.className = "empty-attribute-class";
      empty.textContent = "None";
      chips.appendChild(empty);
    }
    card.append(heading, description, chips);
    attributeClasses.appendChild(card);
  });
  section.appendChild(attributeClasses);
  container.appendChild(section);
}
