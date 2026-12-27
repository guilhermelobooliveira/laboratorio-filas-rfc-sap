import { SAMPLE_EVENTS } from "./data.js";
import { filterEvents, formatAge, summarizeEvents, triageEvent } from "./core.js";

const $ = (selector) => document.querySelector(selector);
const priorityNames = { critical: "Crítica", high: "Alta", medium: "Média", low: "Baixa" };
const sourceNames = { SM58: "SM58 · tRFC", SMQ1: "SMQ1 · outbound", SMQ2: "SMQ2 · inbound" };
const statusNames = { SYSFAIL: "SYSFAIL", READY: "READY", EXECUTED: "EXECUTED" };
const filters = { query: "", source: "all", priority: "all", age: "all" };
let selectedId = SAMPLE_EVENTS[0].id;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function addCell(row, node) {
  const td = document.createElement("td");
  td.append(node);
  row.append(td);
}
function getPriorityBadge(priority, extraClass = "") {
  return element("span", `priority-badge priority-${priority}${extraClass ? ` ${extraClass}` : ""}`, priorityNames[priority]);
}
function renderMetrics() {
  const summary = summarizeEvents(SAMPLE_EVENTS);
  $("#metric-total").textContent = summary.total;
  $("#metric-critical").textContent = summary.critical;
  $("#metric-high").textContent = summary.high;
  $("#metric-old").textContent = summary.olderThanHour;
}
function renderRows(events) {
  const tbody = $("#event-rows");
  tbody.replaceChildren();
  $("#empty-state").hidden = events.length > 0;
  $(".table-wrap table").hidden = events.length === 0;
  for (const event of events) {
    const row = document.createElement("tr");
    if (event.id === selectedId) row.classList.add("selected");
    const priorityCell = element("span");
    priorityCell.append(getPriorityBadge(event.priority));
    addCell(row, priorityCell);
    const source = element("span", "origin-tag", event.source);
    source.title = sourceNames[event.source];
    addCell(row, source);
    const queueCell = element("span");
    queueCell.append(element("span", "queue-name", event.queue), element("span", "queue-id", event.id));
    addCell(row, queueCell);
    const status = element("span", "status-text", statusNames[event.status] ?? event.status);
    addCell(row, status);
    const age = element("span", `age-text${event.ageMinutes >= 60 ? " age-old" : ""}`, `há ${formatAge(event.ageMinutes)}`);
    addCell(row, age);
    const open = element("button", "row-open", "↗");
    open.type = "button";
    open.setAttribute("aria-label", `Ver triagem do evento ${event.id}`);
    open.setAttribute("aria-pressed", String(event.id === selectedId));
    open.addEventListener("click", () => { selectedId = event.id; render(); });
    addCell(row, open);
    tbody.append(row);
  }
  $("#result-count").textContent = `${events.length} ${events.length === 1 ? "resultado" : "resultados"}`;
}
function renderDetail(event) {
  const container = $("#detail-content");
  container.replaceChildren();
  if (!event) {
    container.append(element("p", "detail-empty", "Nenhum resultado para exibir. Ajuste os filtros para selecionar um evento."));
    return;
  }
  const guidance = triageEvent(event);
  const id = element("p", "detail-event-id", event.id);
  const title = element("h3", "", guidance.title);
  title.id = "detail-title";
  const badge = getPriorityBadge(event.priority, "detail-priority");
  const rationale = element("p", "detail-summary", guidance.rationale);
  container.append(id, title, badge, rationale);
  const meta = element("div", "detail-meta");
  for (const [label, value] of [["Origem", sourceNames[event.source]], ["Status", statusNames[event.status] ?? event.status], ["Sistema / cliente", `${event.system} / ${event.client}`], ["Destino", event.destination], ["Idade / tentativas", `${formatAge(event.ageMinutes)} / ${event.retries}`], ["Categoria", event.category]]) {
    const cell = element("div", "meta-cell");
    cell.append(element("span", "", label), element("strong", "", value));
    meta.append(cell);
  }
  container.append(meta);
  const contextHeading = element("h4", "", "Pista de contexto");
  const context = element("p", "detail-summary", `${guidance.sourceContext} ${event.note}`);
  const checksHeading = element("h4", "", "Verificações não destrutivas");
  const checks = element("ul");
  for (const check of guidance.checks) checks.append(element("li", "", check));
  const route = element("div", "route-box", guidance.route);
  const safety = element("div", "safety-box", guidance.safety);
  container.append(contextHeading, context, checksHeading, checks, route, safety);
}
function render() {
  const events = filterEvents(SAMPLE_EVENTS, filters);
  if (!events.some((event) => event.id === selectedId)) selectedId = events[0]?.id ?? null;
  renderRows(events);
  renderDetail(SAMPLE_EVENTS.find((event) => event.id === selectedId));
}

$("#query").addEventListener("input", (event) => { filters.query = event.target.value; render(); });
$("#source").addEventListener("change", (event) => { filters.source = event.target.value; render(); });
$("#priority").addEventListener("change", (event) => { filters.priority = event.target.value; render(); });
$("#age").addEventListener("change", (event) => { filters.age = event.target.value; render(); });
$("#filters").addEventListener("submit", (event) => event.preventDefault());
$("#reset").addEventListener("click", () => {
  Object.assign(filters, { query: "", source: "all", priority: "all", age: "all" });
  $("#query").value = ""; $("#source").value = "all"; $("#priority").value = "all"; $("#age").value = "all";
  render(); $("#query").focus();
});
document.querySelectorAll("[data-quick]").forEach((button) => button.addEventListener("click", () => {
  Object.assign(filters, { query: "", source: "all", priority: "all", age: "all" });
  $("#query").value = ""; $("#source").value = "all";
  if (button.dataset.quick === "critical") { filters.priority = "critical"; $("#priority").value = "critical"; $("#age").value = "all"; }
  else { filters.age = "old"; $("#age").value = "old"; $("#priority").value = "all"; }
  render();
}));
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault(); $("#query").focus();
  }
});
renderMetrics();
render();
