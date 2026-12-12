import { renderRelationTable } from "./renderTable.js";

export function renderFinalRelations(finalRelations, container) {
  const section = document.createElement("section");
  section.className = "analysis-card";
  const title = document.createElement("h2");
  title.className = "results-section-title";
  title.textContent = "Normalized schema";
  section.appendChild(title);

  const relations = document.createElement("div");
  relations.className = "final-relations";
  finalRelations.forEach((r, index) => {
    relations.appendChild(
      renderRelationTable(`R${index + 1}`, r.attributes, { badge: "BCNF" })
    );
  });
  section.appendChild(relations);
  container.appendChild(section);
}
