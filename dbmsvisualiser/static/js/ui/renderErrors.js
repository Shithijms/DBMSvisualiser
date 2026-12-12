export function renderErrors(errors, container = document.getElementById("output")) {
  const section = document.createElement("section");
  section.className = "error-panel";
  section.setAttribute("role", "alert");

  const title = document.createElement("h3");
  title.textContent = "Please correct the following";
  section.appendChild(title);

  const list = document.createElement("ul");
  errors.forEach(error => {
    const item = document.createElement("li");
    item.textContent = error;
    list.appendChild(item);
  });
  section.appendChild(list);
  container.appendChild(section);
}
