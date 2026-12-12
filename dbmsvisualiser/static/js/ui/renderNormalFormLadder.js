function formatFD(fd) {
  return `${[...fd.left].join(", ")} -> ${[...fd.right].join(", ")}`;
}

export function renderNormalFormLadder(analysis, container) {
  const forms = [
    { name: "1NF", passed: true },
    {
      name: "2NF",
      passed: analysis.violations.secondNF.length === 0,
      violation: analysis.violations.secondNF[0]
    },
    {
      name: "3NF",
      passed: analysis.violations.thirdNF.length === 0,
      violation: analysis.violations.thirdNF[0]
    },
    {
      name: "BCNF",
      passed: analysis.violations.bcnf.length === 0,
      violation: analysis.violations.bcnf[0]
    }
  ];

  const section = document.createElement("section");
  section.className = "analysis-card";
  const title = document.createElement("h3");
  title.textContent = "Normal form checks";
  section.appendChild(title);

  const ladder = document.createElement("div");
  ladder.className = "nf-ladder";
  ladder.setAttribute("aria-label", "Normal form progression");
  forms.forEach((form, index) => {
    const item = document.createElement("article");
    item.className = `nf-node ${form.passed ? "is-passed" : "is-failed"}`;
    if (form.name === analysis.highest) {
      item.classList.add("is-highest");
    }

    const top = document.createElement("div");
    top.className = "nf-node-top";
    const number = document.createElement("span");
    number.className = "nf-node-number";
    number.textContent = `0${index + 1}`;
    const status = document.createElement("span");
    status.className = "nf-node-status";
    status.textContent =
      form.name === "1NF" ? "ASSUMED" : form.passed ? "PASS" : "FIX";
    top.append(number, status);

    const name = document.createElement("h4");
    name.textContent = form.name;
    const detail = document.createElement("p");
    detail.textContent = [
      "Atomic values",
      "No partial key dependency",
      "Non-prime values satisfy key rule",
      "Every determinant is a superkey"
    ][index];
    item.append(top, name, detail);

    if (!form.passed && form.violation) {
      const dependency = document.createElement("code");
      dependency.className = "nf-violation";
      dependency.textContent = formatFD(form.violation);
      item.appendChild(dependency);
    }
    if (form.name === "1NF") {
      const assumption = document.createElement("span");
      assumption.className = "nf-assumption";
      assumption.textContent = "Data not inspected";
      item.appendChild(assumption);
    } else if (form.name === analysis.highest && form.passed) {
      const highest = document.createElement("span");
      highest.className = "highest-marker";
      highest.textContent = "Highest reached";
      item.appendChild(highest);
    }
    ladder.appendChild(item);
  });
  section.appendChild(ladder);
  container.appendChild(section);
}
