export function renderRelationTable(
  name,
  attributes,
  { roles = new Map(), badge = "Relation" } = {}
) {
  const wrapper = document.createElement("article");
  wrapper.className = "relation-card";

  const heading = document.createElement("div");
  heading.className = "relation-card-heading";

  const title = document.createElement("h3");
  title.textContent = name;
  const label = document.createElement("span");
  label.className = "relation-type";
  label.textContent = badge;
  heading.append(title, label);
  wrapper.appendChild(heading);

  const table = document.createElement("table");
  table.className = "relation-table";
  table.setAttribute("aria-label", `${name} schema`);

  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  ["Attribute", "Role"].forEach(value => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = value;
    headerRow.appendChild(cell);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const body = document.createElement("tbody");
  [...attributes].forEach(attribute => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("th");
    nameCell.scope = "row";
    nameCell.textContent = attribute;

    const roleCell = document.createElement("td");
    const role = roles.get(attribute) || { label: "Attribute", kind: "ordinary" };
    const roleBadge = document.createElement("span");
    roleBadge.className = `attribute-role role-${role.kind}`;
    roleBadge.textContent = role.label;
    roleCell.appendChild(roleBadge);

    row.append(nameCell, roleCell);
    body.appendChild(row);
  });
  table.appendChild(body);
  wrapper.appendChild(table);

  return wrapper;
}
