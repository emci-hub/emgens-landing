const list = document.getElementById("projects");
const CHECK_TIMEOUT_MS = 4000;

function hostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function setBadge(badge, state) {
  const labels = { checking: "Checking…", live: "Live", down: "Down" };
  badge.dataset.state = state;
  badge.className = `status-badge status-${state}`;
  badge.querySelector(".status-label").textContent = labels[state];
}

// no-cors can only tell "the domain responded to something" from "nothing
// responded at all" — it can't verify the response is actually a healthy
// page vs. an error page. That's an accepted limitation, not a bug to fix.
async function checkReachable(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  try {
    await fetch(url, {
      mode: "no-cors",
      cache: "no-store",
      signal: controller.signal,
    });
    return "live";
  } catch {
    return "down";
  } finally {
    clearTimeout(timer);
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

    const badge = document.createElement("p");
    badge.className = "status-badge status-checking";
    badge.dataset.state = "checking";
    badge.title = "Opens externally";
    const dot = document.createElement("span");
    dot.className = "status-dot";
    dot.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.className = "status-label";
    label.textContent = "Checking…";
    badge.append(dot, label);

    link.append(top, description, badge);
    item.append(link);
    list.append(item);

    checkReachable(project.url).then((state) => setBadge(badge, state));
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
