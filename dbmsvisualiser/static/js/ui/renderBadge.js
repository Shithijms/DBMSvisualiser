export function renderNFBadge(nf, container) {
  const badge = document.createElement("div");
  badge.className = "highest-nf";
  const label = document.createElement("span");
  label.textContent = "Highest normal form";
  const result = document.createElement("strong");
  result.textContent = nf;
  badge.append(label, result);
  container.appendChild(badge);
}
