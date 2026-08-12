const list = document.getElementById("projects");

function hostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function renderProjects(projects) {
  list.replaceChildren();

  for (const project of projects) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.className = "ui-card";
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const top = document.createElement("div");
    top.className = "card-top";

    const titles = document.createElement("div");
    const name = document.createElement("p");
    name.className = "card-name";
    name.textContent = project.name;
    const host = document.createElement("p");
    host.className = "card-url";
    host.textContent = hostnameLabel(project.url);
    titles.append(name, host);
    top.append(titles);

    const description = document.createElement("p");
    description.className = "card-description";
    description.textContent = project.description;

    const note = document.createElement("p");
    note.className = "external-note";
    note.textContent = "Opens externally";

    link.append(top, description, note);
    item.append(link);
    list.append(item);
  }
}

function renderError(message) {
  list.replaceChildren();
  const error = document.createElement("p");
  error.className = "error";
  error.textContent = message;
  list.append(error);
}

fetch("/projects.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Could not load projects.json (${response.status})`);
    return response.json();
  })
  .then((projects) => {
    if (!Array.isArray(projects)) throw new Error("projects.json must be an array");
    renderProjects(projects);
  })
  .catch((err) => {
    renderError(err.message || "Could not load projects.");
  });
