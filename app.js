/* DexUnison: buildless, portable project page. */
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

// Preview clips are excerpts of the approved project video and its source renders.
// Interaction tags remain available for archived layout previews.
const examples = [
  { id: "screw", task: "05", title: "Powered Screw Fastening", subtitle: "Hold down the box lid and drive the preinstalled screw, then lift the bit clear.", tags: ["tools", "bimanual"] },
  { id: "writing", task: "57", title: "Letter A Writing", subtitle: "Steady the writing surface and write an uppercase A, lifting the pen between strokes.", tags: ["tools", "bimanual"] },
  { id: "dropper", task: "98", title: "Metered Liquid Transfer", subtitle: "Hold the third test tube and dispense 15 microliters into it with the spring dropper.", tags: ["tools", "bimanual"] },
  { id: "rotary", task: "02", title: "Rotary Machine Tending", subtitle: "Load blanks onto the rotating table and transfer polished workpieces to the output bin.", tags: ["dynamic", "bimanual"] },
  { id: "valve", task: "08", title: "Flow Valve Turning", subtitle: "Turn the horizontal handwheel approximately half a revolution, alternating rotation and regrasping.", tags: ["bimanual"] },
  { id: "glue", task: "54", title: "Adhesive Bead Application", subtitle: "Steady the workpieces and apply a continuous bead of hot glue along the seam.", tags: ["tools", "bimanual"] },
  { id: "thermometer", task: "81", title: "Infrared Temperature Measurement", subtitle: "Support the pan and measure the center and edge of the salmon fillet.", tags: ["tools", "bimanual"] },
  { id: "trigger", task: "56", title: "Cooling Slot Cleaning with an Air Gun", subtitle: "Stabilize the motor housing and clean its cooling slots with an air gun.", tags: ["tools", "bimanual"] },
  { id: "jar", task: "71", title: "Jar Opening, Loading, and Resealing", subtitle: "Unscrew the lid, place the ball inside, and screw the lid back on.", tags: ["bimanual"] },
  { id: "ball", task: "84", title: "Ball Placement on a Stand", subtitle: "Cradle the ball with both hands and place it stably on the ring stand.", tags: ["bimanual"] },
  { id: "pump", task: "97", title: "Pump Valve Assembly", subtitle: "Stabilize the valve body, insert the core and end cap, then release the completed assembly.", tags: ["bimanual"] },
  { id: "cable", task: "36", title: "Cable Drum Rolling", subtitle: "Roll the drum forward with both hands and leave it at rest in the marked region.", tags: ["bimanual"] },
  { id: "ratchet", task: "13", title: "Powered Ratchet Fastening", subtitle: "Support the flange and tighten the nut with the powered ratchet, then withdraw the tool.", tags: ["tools", "bimanual"] },
  { id: "lens", task: "01", title: "Camera Lens Removal", subtitle: "Support the camera, press the release, rotate and separate the lens, then hold both steady.", tags: ["bimanual"] },
  { id: "bread", task: "91", title: "Bread Plating with Tongs", subtitle: "Hold a plate level and place three bread rolls on it with tongs.", tags: ["tools", "bimanual"] },
  { id: "tweezers", task: "94", title: "Stir Bar Insertion with Tweezers", subtitle: "Hold the test tube upright and use tweezers to insert a stir bar.", tags: ["tools", "bimanual"] },
  { id: "conveyor", task: "37", title: "Conveyor Bottle Scanning", subtitle: "Pick up three conveyor-belt bottles, scan each barcode, and place them in the bin.", tags: ["dynamic", "bimanual"] },
  { id: "cake", task: "83", title: "Cake Plating on a Divided Plate", subtitle: "Hold the divided plate level and serve one cake into each of its four compartments.", tags: ["tools", "bimanual"] },
  { id: "cork", task: "63", title: "Cork Extraction with an Electric Corkscrew", subtitle: "Steady the wine bottle and extract its cork with an electric corkscrew.", tags: ["tools", "bimanual"] },
  { id: "cabinet", task: "09", title: "Cola Retrieval from a Cabinet", subtitle: "Hold the cabinet door open and place the cola can on the tabletop.", tags: ["bimanual"] },
  { id: "pen", task: "99", title: "Pen Spinning", subtitle: "Pick up a pen in each hand and spin both through at least two full revolutions.", tags: ["inhand", "bimanual"] },
];

const policies = [
  { name: "Diffusion Policy", successes: 14, sr: 4.67, coverage: 8, all: 2 },
  { name: "π₀.₅", successes: 30, sr: 10.00, coverage: 14, all: 6 },
  { name: "Motus", successes: 24, sr: 8.00, coverage: 11, all: 6 },
  { name: "LingBot-VLA", successes: 20, sr: 6.67, coverage: 9, all: 4 },
  { name: "Fast-WAM", successes: 17, sr: 5.67, coverage: 7, all: 5 },
  { name: "OpenWAM", successes: 45, sr: 15.00, coverage: 17, all: 12 },
];

// Load and play ambient video only while it is visible. All motion has a pause control.
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let previewsPaused = reducedMotion.matches;
const visiblePreviews = new Set();
const userVideos = new Set($$("video[controls]"));
function previewsBlocked() {
  // Inline playback does not lock previews elsewhere on the page.
  return previewsPaused || document.hidden || !!$("dialog[open]");
}
function updatePreviews() {
  const blocked = previewsBlocked();
  for (const video of $$("video[data-autoplay]")) {
    if (!blocked && visiblePreviews.has(video) && video.getClientRects().length) {
      if (!video.getAttribute("src")) video.src = video.dataset.src;
      video.play().catch(() => {}); // A browser may require a user gesture.
    } else video.pause();
  }
}
const previewObserver = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
    if (isIntersecting && intersectionRatio > .1) visiblePreviews.add(target);
    else visiblePreviews.delete(target);
  });
  updatePreviews();
}, { threshold: [0, .12, .5] });
function observePreviews(root = document) {
  $$("video[data-autoplay]", root).forEach((video) => previewObserver.observe(video));
}
function updateMotionLabel() {
  $("#motion-toggle").setAttribute("aria-pressed", String(previewsPaused));
  $("#motion-toggle").innerHTML = previewsPaused
    ? '<span aria-hidden="true">▶</span> Play previews'
    : '<span aria-hidden="true">Ⅱ</span> Pause previews';
  const workspaceToggle = $(".workspace-motion");
  workspaceToggle.setAttribute("aria-pressed", String(previewsPaused));
  workspaceToggle.innerHTML = previewsPaused
    ? '<span aria-hidden="true">▶</span> Play videos'
    : '<span aria-hidden="true">Ⅱ</span> Pause videos';
}
$$("#motion-toggle, .workspace-motion").forEach((button) => button.addEventListener("click", () => {
  previewsPaused = !previewsPaused;
  updateMotionLabel(); updatePreviews();
}));
reducedMotion.addEventListener("change", () => {
  previewsPaused = reducedMotion.matches;
  updateMotionLabel(); updatePreviews();
});
document.addEventListener("visibilitychange", updatePreviews);
function registerUserVideo(video) {
  userVideos.add(video);
  video.addEventListener("play", () => {
    userVideos.forEach((other) => { if (other !== video) other.pause(); });
    updatePreviews();
  });
  video.addEventListener("pause", updatePreviews);
  video.addEventListener("ended", updatePreviews);
}
userVideos.forEach(registerUserVideo);

// Keep YouTube as the default, with an explicit GitHub-hosted fallback.
const demoBackup = $("#demo-backup");
demoBackup?.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const player = $(".full-video iframe");
  if (!player) return;
  event.preventDefault();
  const video = document.createElement("video");
  video.id = "full-demo";
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.tabIndex = 0;
  video.poster = "assets/images/demo-opening.webp";
  video.src = demoBackup.href;
  video.setAttribute("aria-label", "DexUnison full project demonstration — GitHub backup");
  player.replaceWith(video);
  registerUserVideo(video);
  demoBackup.hidden = true;
  video.focus({ preventScroll: true });
  video.play().catch(() => {}); // Native controls remain available if playback is blocked.
});

// Workspace carousel: native touch/trackpad scrolling, mouse dragging and arrows.
const workspaceTrack = $("#workspace-track");
const workspaceCards = $$(".workspace-card", workspaceTrack);
const workspacePrev = $("#workspace-prev");
const workspaceNext = $("#workspace-next");
function workspaceStride() {
  return workspaceCards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(workspaceTrack).columnGap);
}
function updateWorkspacePosition() {
  const bounds = workspaceTrack.getBoundingClientRect();
  const videoBounds = $("video", workspaceCards[0]).getBoundingClientRect();
  $(".workspace-stage").style.setProperty("--workspace-arrow-y", `${videoBounds.top - bounds.top + videoBounds.height / 2}px`);
  const shown = workspaceCards.map((card, index) => {
    const rect = card.getBoundingClientRect();
    const visible = Math.max(0, Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left));
    return visible / rect.width > .5 ? index + 1 : null;
  }).filter(Boolean);
  if (shown.length) $(".workspace-position").textContent = `${shown[0]}${shown.length > 1 ? `–${shown.at(-1)}` : ""} / 6 workspaces`;
  workspacePrev.disabled = workspaceTrack.scrollLeft <= 3;
  workspaceNext.disabled = workspaceTrack.scrollLeft >= workspaceTrack.scrollWidth - workspaceTrack.clientWidth - 3;
}
function moveWorkspace(direction) {
  workspaceTrack.scrollBy({ left: workspaceStride() * direction, behavior: reducedMotion.matches ? "instant" : "smooth" });
}
workspacePrev.addEventListener("click", () => moveWorkspace(-1));
workspaceNext.addEventListener("click", () => moveWorkspace(1));
workspaceTrack.addEventListener("scroll", updateWorkspacePosition, { passive: true });
new ResizeObserver(updateWorkspacePosition).observe(workspaceTrack);
workspaceTrack.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault(); moveWorkspace(event.key === "ArrowLeft" ? -1 : 1);
  } else if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    workspaceTrack.scrollTo({ left: event.key === "Home" ? 0 : workspaceTrack.scrollWidth, behavior: reducedMotion.matches ? "instant" : "smooth" });
  }
});
let workspaceDrag = null;
let suppressWorkspaceClick = false;
workspaceTrack.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  suppressWorkspaceClick = false;
  workspaceDrag = { x: event.clientX, scroll: workspaceTrack.scrollLeft, dragged: false };
});
workspaceTrack.addEventListener("pointermove", (event) => {
  if (!workspaceDrag) return;
  if (!workspaceDrag.dragged) {
    if (Math.abs(event.clientX - workspaceDrag.x) < 6) return;
    workspaceDrag.dragged = true;
    workspaceTrack.setPointerCapture(event.pointerId);
    workspaceTrack.classList.add("is-dragging");
  }
  workspaceTrack.scrollLeft = workspaceDrag.scroll - (event.clientX - workspaceDrag.x);
});
function finishWorkspaceDrag() {
  if (!workspaceDrag) return;
  const dragged = workspaceDrag.dragged;
  suppressWorkspaceClick = dragged;
  workspaceDrag = null;
  if (!dragged) return;
  const destination = Math.round(workspaceTrack.scrollLeft / workspaceStride()) * workspaceStride();
  workspaceTrack.classList.remove("is-dragging");
  workspaceTrack.scrollTo({ left: destination, behavior: reducedMotion.matches ? "instant" : "smooth" });
}
workspaceTrack.addEventListener("pointerup", finishWorkspaceDrag);
workspaceTrack.addEventListener("pointercancel", finishWorkspaceDrag);
workspaceTrack.addEventListener("lostpointercapture", finishWorkspaceDrag);

// Mobile navigation.
$(".menu-toggle").addEventListener("click", () => {
  const expanded = $(".menu-toggle").getAttribute("aria-expanded") !== "true";
  $(".menu-toggle").setAttribute("aria-expanded", String(expanded));
  $("#site-nav").classList.toggle("open", expanded);
});
$$("#site-nav a").forEach((link) => link.addEventListener("click", () => {
  $("#site-nav").classList.remove("open");
  $(".menu-toggle").setAttribute("aria-expanded", "false");
}));

// Representative video gallery. The main page displays every example directly.
let activeFilter = "all";
let expandedGallery = false;
function renderExamples() {
  const grid = $("#task-grid");
  $$("video[data-autoplay]", grid).forEach((v) => {
    v.pause(); previewObserver.unobserve(v); visiblePreviews.delete(v);
  });
  const matching = examples.filter((e) => activeFilter === "all" || e.tags.includes(activeFilter));
  const shown = !$("#show-more") || expandedGallery || activeFilter !== "all"
    ? matching : matching.slice(0, 6);
  grid.innerHTML = shown.map((e) => `<button class="task-card" data-example="${e.id}" aria-label="Watch ${escapeHTML(e.title)}">
    <span class="task-media"><video muted loop playsinline preload="none" data-autoplay data-src="assets/video/${e.id}.mp4" poster="assets/images/${e.id}.webp" aria-hidden="true" tabindex="-1"></video><span class="task-play" aria-hidden="true">▶</span></span>
    <span class="task-copy"><strong>${escapeHTML(e.title)}</strong><small>${escapeHTML(e.subtitle)}</small></span></button>`).join("");
  if ($("#example-count")) $("#example-count").textContent = `${shown.length} of ${matching.length} representative examples`;
  if ($("#show-more")) {
    $("#show-more").hidden = activeFilter !== "all";
    $("#show-more").innerHTML = expandedGallery ? 'Show fewer examples <span aria-hidden="true">↑</span>' : 'Show more examples <span aria-hidden="true">↓</span>';
  }
  observePreviews(grid);
}
$$("[data-filter]").forEach((button) => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  $$("[data-filter]").forEach((b) => {
    b.classList.toggle("active", b === button);
    b.setAttribute("aria-pressed", String(b === button));
  });
  renderExamples();
}));
$("#show-more")?.addEventListener("click", () => {
  expandedGallery = !expandedGallery;
  renderExamples();
});

// Accessible native dialogs: Escape, close button, or backdrop click.
function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add("modal-open");
  updatePreviews();
}
$$("dialog").forEach((dialog) => {
  $(".dialog-close", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener("close", () => {
    $$("video", dialog).forEach((v) => v.pause());
    if (!$("dialog[open]")) document.body.classList.remove("modal-open");
    updatePreviews();
  });
});
workspaceTrack.addEventListener("click", (event) => {
  if (suppressWorkspaceClick && event.detail > 0) {
    suppressWorkspaceClick = false;
    return;
  }
  const button = event.target.closest(".workspace-preview");
  if (!button) return;
  const preview = $("video", button);
  const name = $("figcaption", button.closest(".workspace-card")).textContent;
  const dialog = $("#workspace-dialog");
  const video = $("video", dialog);
  const startTime = preview.currentTime || 0;
  video.pause();
  video.poster = preview.poster;
  video.setAttribute("aria-label", `${name} workspace video`);
  video.onloadedmetadata = () => { video.currentTime = startTime; };
  video.src = preview.dataset.src;
  $("#workspace-dialog-title").textContent = name;
  openDialog(dialog);
  video.play().catch(() => {});
});
let catalogPromise;
async function getCatalog() {
  if (!catalogPromise) catalogPromise = fetch("catalog.json").then((response) => {
    if (!response.ok) throw new Error("The task catalog could not be loaded.");
    return response.json();
  }).catch((error) => { catalogPromise = null; throw error; });
  return catalogPromise;
}
let activeExampleId;
$("#task-grid").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-example]");
  if (!button) return;
  const example = examples.find((e) => e.id === button.dataset.example);
  activeExampleId = example.id;
  const oldVideo = $("#task-dialog video");
  if (oldVideo) { oldVideo.pause(); userVideos.delete(oldVideo); }
  $("#task-dialog-content").innerHTML = `<video controls playsinline preload="metadata" poster="assets/images/${example.id}.webp" aria-label="${escapeHTML(example.title)}"><source src="assets/video/${example.id}.mp4" type="video/mp4"></video><div class="task-detail-copy"><p class="eyebrow">Task ${example.task} · DexUnison</p><h3>${escapeHTML(example.title)}</h3><p class="task-instruction">${escapeHTML(example.subtitle)}</p></div>`;
  const video = $("#task-dialog video");
  registerUserVideo(video);
  openDialog($("#task-dialog"));
  video.play().catch(() => {});
  try {
    const task = (await getCatalog()).find((t) => t.id === example.task);
    if (task && activeExampleId === example.id) $(".task-instruction").textContent = task.instruction;
  } catch { /* The clip and concise description remain available offline. */ }
});
$$(".image-zoom").forEach((button) => button.addEventListener("click", () => {
  $("#zoomed-image").src = button.dataset.image;
  $("#zoomed-image").alt = button.dataset.caption;
  $("#zoomed-caption").textContent = button.dataset.caption;
  openDialog($("#image-dialog"));
}));

// Searchable catalog, transcribed from the paper's task table.
let catalog = [];
let catalogPage = 0;
const pageSize = 12;
function renderCatalog() {
  const term = $("#catalog-search").value.trim().toLowerCase();
  const matches = catalog.filter((t) => `${t.title} ${t.instruction}`.toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  catalogPage = Math.min(catalogPage, pages - 1);
  const shown = matches.slice(catalogPage * pageSize, (catalogPage + 1) * pageSize);
  $("#catalog-grid").innerHTML = shown.length ? shown.map((t) => `<article class="catalog-card"><img src="${escapeHTML(t.image)}" alt="${escapeHTML(t.title)}" loading="lazy"><h3><span class="catalog-id">${escapeHTML(t.id)}</span> ${escapeHTML(t.title)}</h3><p>${escapeHTML(t.instruction)}</p></article>`).join("") : '<p class="empty-state">No matching tasks. Try another object or action.</p>';
  $("#catalog-count").textContent = `${matches.length} ${matches.length === 1 ? "task" : "tasks"}${term ? " matching your search" : " in the benchmark"}`;
  $("#catalog-page").textContent = `Page ${catalogPage + 1} of ${pages}`;
  $("#catalog-prev").disabled = catalogPage === 0;
  $("#catalog-next").disabled = catalogPage >= pages - 1;
}
async function openCatalog() {
  openDialog($("#catalog-dialog"));
  $("#catalog-search").focus({ preventScroll: true });
  if (catalog.length) return renderCatalog();
  $("#catalog-count").textContent = "Loading task descriptions…";
  $("#catalog-prev").disabled = $("#catalog-next").disabled = true;
  try { catalog = await getCatalog(); renderCatalog(); }
  catch { $("#catalog-count").textContent = "The catalog could not be loaded. Close and reopen to retry."; }
}
$$("[data-open-catalog]").forEach((button) => button.addEventListener("click", openCatalog));
$("#catalog-search").addEventListener("input", () => { catalogPage = 0; renderCatalog(); });
$("#catalog-prev").addEventListener("click", () => { catalogPage--; renderCatalog(); $("#catalog-dialog").scrollTo({ top: 0 }); });
$("#catalog-next").addEventListener("click", () => { catalogPage++; renderCatalog(); $("#catalog-dialog").scrollTo({ top: 0 }); });

// All values reproduce the paper's overall performance table.
const metricDescriptions = {
  sr: "Successful episodes out of 300 per policy (%)",
  coverage: "Tasks solved on at least one of three seeds (out of 100)",
  all: "Tasks successful under all 3 evaluation seeds (out of 100 tasks)",
};
function renderChart(metric) {
  const unit = metric === "sr" ? "%" : "";
  const values = policies.map((p) => `${p.name}: ${metric === "sr" ? p[metric].toFixed(2) : p[metric]}${unit}`);
  $("#chart").setAttribute("aria-label", `${metricDescriptions[metric]}. ${values.join("; ")}.`);
  $("#chart").innerHTML = policies.map((p) => `<div class="bar-row${p.name === "OpenWAM" ? " best" : ""}" aria-hidden="true"><span>${p.name}</span><div class="bar-track"><div class="bar-fill" style="width:${p[metric] / 20 * 100}%"></div></div><span class="bar-value">${metric === "sr" ? p[metric].toFixed(2) : p[metric]}${unit}</span></div>`).join("");
  $("#axis-max").textContent = metric === "sr" ? "20%" : "20 tasks";
  $("#metric-description").textContent = metricDescriptions[metric];
}
$$("[data-metric]").forEach((button) => button.addEventListener("click", () => {
  $$("[data-metric]").forEach((b) => {
    b.classList.toggle("active", b === button);
    b.setAttribute("aria-pressed", String(b === button));
  });
  renderChart(button.dataset.metric);
}));
$("#results-body").innerHTML = policies.map((p) => `<tr${p.name === "OpenWAM" ? ' class="best"' : ""}><th scope="row">${p.name}</th><td>${p.successes} / 300</td><td>${p.sr.toFixed(2)}%</td><td>${p.coverage}</td><td>${p.all}</td></tr>`).join("");

$("#copy-citation").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("#bibtex").textContent);
    $("#copy-citation").textContent = "Copied";
    $("#copy-status").textContent = "BibTeX copied to clipboard.";
    setTimeout(() => { $("#copy-citation").textContent = "Copy BibTeX"; }, 2000);
  } catch {
    const selection = getSelection();
    const range = document.createRange(); range.selectNodeContents($("#bibtex"));
    selection.removeAllRanges(); selection.addRange(range);
    $("#copy-status").textContent = "Citation selected. Use your browser’s copy command.";
  }
});

updateMotionLabel();
renderExamples();
renderChart("sr");
observePreviews();
