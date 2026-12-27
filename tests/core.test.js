import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_EVENTS } from "../src/data.js";
import { filterEvents, formatAge, summarizeEvents, triageEvent } from "../src/core.js";

test("filtros combinam texto, origem, prioridade e idade", () => {
  const result = filterEvents(SAMPLE_EVENTS, { query: "DEST_PAY_DEMO", source: "SM58", priority: "high", age: "old" });
  assert.deepEqual(result.map((event) => event.id), ["LAB-TRFC-010"]);
});

test("filtro de idade separa exatamente o limite de 60 minutos", () => {
  const old = filterEvents(SAMPLE_EVENTS, { age: "old" });
  const fresh = filterEvents(SAMPLE_EVENTS, { age: "fresh" });
  assert.ok(old.every((event) => event.ageMinutes >= 60));
  assert.ok(fresh.every((event) => event.ageMinutes < 60));
  assert.equal(old.length + fresh.length, SAMPLE_EVENTS.length);
});

test("ordenacao prioriza criticidade e depois idade", () => {
  const result = filterEvents(SAMPLE_EVENTS);
  assert.equal(result[0].priority, "critical");
  assert.equal(result[0].id, "LAB-QOUT-012");
  assert.ok(result.findIndex((event) => event.priority === "high") < result.findIndex((event) => event.priority === "medium"));
});

test("resumo contabiliza prioridade e itens antigos", () => {
  assert.deepEqual(summarizeEvents(SAMPLE_EVENTS), { total: 12, critical: 3, high: 4, medium: 3, low: 2, olderThanHour: 7 });
});

test("triagem fornece contexto da origem e limite de seguranca", () => {
  const triage = triageEvent(SAMPLE_EVENTS.find((event) => event.source === "SMQ2"));
  assert.match(triage.sourceContext, /inbound/i);
  assert.match(triage.safety, /Não reprocessar/);
  assert.ok(triage.checks.length >= 3);
});

test("triagem rejeita evento sem prioridade reconhecida", () => {
  assert.throws(() => triageEvent({ priority: "unknown" }), TypeError);
});

test("formatacao de idade cobre minutos e horas", () => {
  assert.equal(formatAge(8), "8 min");
  assert.equal(formatAge(60), "1 h");
  assert.equal(formatAge(125), "2 h 5 min");
});

test("dataset usa IDs unicos e apenas fontes conceituais previstas", () => {
  const ids = SAMPLE_EVENTS.map((event) => event.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(SAMPLE_EVENTS.every((event) => ["SM58", "SMQ1", "SMQ2"].includes(event.source)));
});
