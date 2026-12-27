const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export function filterEvents(events, filters = {}) {
  const needle = (filters.query ?? "").trim().toLocaleLowerCase("pt-BR");
  return events.filter((event) => {
    const searchable = [event.id, event.queue, event.source, event.system, event.client,
      event.destination, event.category, event.status, event.message, event.owner]
      .join(" ").toLocaleLowerCase("pt-BR");
    if (needle && !searchable.includes(needle)) return false;
    if (filters.source && filters.source !== "all" && event.source !== filters.source) return false;
    if (filters.priority && filters.priority !== "all" && event.priority !== filters.priority) return false;
    if (filters.status && filters.status !== "all" && event.status !== filters.status) return false;
    if (filters.age === "old" && event.ageMinutes < 60) return false;
    if (filters.age === "fresh" && event.ageMinutes >= 60) return false;
    return true;
  }).sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.ageMinutes - a.ageMinutes);
}

export function summarizeEvents(events) {
  return events.reduce((summary, event) => {
    summary.total += 1;
    summary[event.priority] += 1;
    if (event.ageMinutes >= 60) summary.olderThanHour += 1;
    return summary;
  }, { total: 0, critical: 0, high: 0, medium: 0, low: 0, olderThanHour: 0 });
}

const PLAYBOOK = {
  critical: {
    title: "Prioridade crítica — validar impacto e acionar responsáveis",
    rationale: "O exemplo combina falha explícita e/ou impacto potencial elevado. A prioridade é orientativa, não representa SLA.",
    checks: [
      "Confirme o impacto funcional e se há processo de negócio parado, usando canais e evidências autorizados.",
      "Verifique se existem ocorrências correlatas por destino, fila, horário ou tipo de erro; preserve os identificadores fictícios deste laboratório.",
      "Colete contexto técnico não destrutivo (status, horário, destino e mensagem) para a análise conjunta de Basis e aplicação."
    ],
    route: "Escalone prontamente ao responsável SAP Basis e ao time dono do processo/aplicação, conforme o fluxo interno da organização."
  },
  high: {
    title: "Prioridade alta — investigar causa antes de qualquer decisão",
    rationale: "Há sinais de falha persistente, idade elevada ou repetição que justificam investigação prioritária.",
    checks: [
      "Compare o evento com outras filas e destinos no mesmo intervalo para buscar um padrão comum.",
      "Confirme com o time funcional se o processo segue ativo e qual é o impacto observado.",
      "Registre mensagem, horário, fila, destino e responsável técnico antes de encaminhar."
    ],
    route: "Encaminhe para Basis e, conforme a causa aparente, para o time de integração ou aplicação responsável."
  },
  medium: {
    title: "Prioridade média — contextualizar e acompanhar",
    rationale: "O item merece validação, mas os dados fictícios não indicam por si só uma interrupção crítica.",
    checks: [
      "Verifique se a ocorrência é isolada ou se há aumento de volume no mesmo destino/fila.",
      "Confirme se o estado e a idade são compatíveis com a janela operacional e o processo de negócio.",
      "Documente evidências e combine o acompanhamento com o responsável pelo fluxo."
    ],
    route: "Direcione para o time técnico dono do fluxo; aumente a prioridade se houver impacto funcional confirmado."
  },
  low: {
    title: "Prioridade baixa — observar e registrar contexto",
    rationale: "O exemplo não apresenta, isoladamente, indicadores suficientes para presumir impacto alto.",
    checks: [
      "Confira se a ocorrência é esperada durante a janela ou atividade relacionada.",
      "Observe recorrência e tendência, sem inferir sucesso ou falha apenas pelo volume.",
      "Registre o contexto e reavalie se aparecer impacto ou mudança de estado."
    ],
    route: "Mantenha no acompanhamento normal definido pela equipe responsável."
  }
};

export function triageEvent(event) {
  if (!event || !PLAYBOOK[event.priority]) throw new TypeError("Evento sem prioridade reconhecida.");
  const sourceContext = {
    SM58: "tRFC: investigar o contexto da chamada e do destino, sem assumir que uma nova tentativa é segura.",
    SMQ1: "Fila outbound: correlacionar o sistema emissor, destino e dependências do fluxo.",
    SMQ2: "Fila inbound: correlacionar a entrada, o destino e a aplicação receptora."
  }[event.source] ?? "Fonte conceitual: valide a origem antes de qualquer conclusão.";
  return {
    ...PLAYBOOK[event.priority],
    sourceContext,
    safety: "Não reprocessar, desbloquear, excluir, editar nem executar chamadas. A ferramenta é apenas demonstrativa e não se conecta ao SAP."
  };
}

export function formatAge(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
}
