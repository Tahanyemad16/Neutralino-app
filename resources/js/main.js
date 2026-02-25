// ── Helpers ──────────────────────────────────────────────


async function getEnvSafe(name, fallback) {
  try {
    return await Neutralino.os.getEnv(name);
  } catch {
    return fallback;
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showSection(sectionId, clickedBtn) {
  const sections = document.querySelectorAll('.section');
  const buttons = document.querySelectorAll('.nav-btn');

  sections.forEach(sec => sec.classList.remove('active-section'));
  buttons.forEach(btn => btn.classList.remove('active'));

  document.getElementById(sectionId).classList.add('active-section');
  clickedBtn.classList.add('active');
}


const sections = document.querySelectorAll(".page-section");
const navLinks = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
  let current = "";

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (pageYOffset >= sectionTop) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach(link => {
    link.classList.remove("active");
    if (link.getAttribute("href") === "#" + current) {
      link.classList.add("active");
    }
  });
});


async function loadSystemInfo() {
  const username = await getEnvSafe("USER", "unknown");
  const home = await getEnvSafe("HOME", "N/A");
  const shell = await getEnvSafe("SHELL", "N/A");

  const container = document.getElementById("sys-details");
  container.innerHTML = [
    `<span class="info-item"><strong>User:</strong> ${escapeHtml(username)}</span>`,
    `<span class="info-item"><strong>OS:</strong> ${NL_OS}</span>`,
    `<span class="info-item"><strong>HOME:</strong> ${escapeHtml(home)}</span>`,
    `<span class="info-item"><strong>SHELL:</strong> ${escapeHtml(shell)}</span>`,
  ].join("");
}


async function loadFiles() {
  const list = document.getElementById("file-list");

  try {
    const entries = await Neutralino.filesystem.readDirectory("./");

    entries.sort((a, b) => {
      if (a.type !== b.type) return a.type === "DIRECTORY" ? -1 : 1;
      return a.entry.localeCompare(b.entry);
    });

    list.innerHTML = entries
      .map((entry) => {
        const isDir = entry.type === "DIRECTORY";
        const icon = isDir ? "📁" : "📄";
        const tag = `<span class="type-tag">${isDir ? "folder" : "file"}</span>`;
        const clickable = isDir ? "" : 'class="clickable"';
        const handler = isDir
          ? ""
          : `onclick="openFile('${entry.entry.replace(/'/g, "\\'")}')"`;
        return `<li ${clickable} ${handler}>${icon} ${escapeHtml(entry.entry)}${tag}</li>`;
      })
      .join("");
  } catch (err) {
    list.innerHTML = `<li>Error reading directory: ${escapeHtml(String(err))}</li>`;
    await Neutralino.debug.log(`Error listing files: ${err}`, "ERROR");
  }
}


async function openFile(filename) {
  const previewSection = document.getElementById("file-preview");
  const previewName = document.getElementById("preview-filename");
  const previewContent = document.getElementById("preview-content");

  previewSection.classList.remove("hidden");
  previewName.textContent = filename;
  previewContent.textContent = "Loading…";

  try {
    const content = await Neutralino.filesystem.readFile(`./${filename}`);
    previewContent.textContent = content;
    await Neutralino.debug.log(`Opened file: ${filename}`, "INFO");
  } catch (err) {
    previewContent.textContent = `Could not read file.\n\n${err}`;
    await Neutralino.debug.log(`Error reading file "${filename}": ${err}`, "ERROR");
  }
}


async function initApp() {
  try {
    await loadSystemInfo();
    await loadFiles();
    await Neutralino.debug.log("App initialized successfully.", "INFO");
  } catch (err) {
    console.error("Initialization error:", err);
    await Neutralino.debug.log(`Initialization error: ${err}`, "ERROR");
  }
}

Neutralino.init();
Neutralino.events.on("ready", initApp);