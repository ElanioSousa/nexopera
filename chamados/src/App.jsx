import { useState, useMemo, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  ArrowLeft,
  AlertTriangle,
  PauseCircle,
  CheckCircle2,
  Lock,
  MessageSquare,
  Inbox,
  Timer,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ *
 * Domínio
 * ------------------------------------------------------------------ */

const PRIORIDADES = ["Baixa", "Normal", "Alta", "Urgente"];
const STATUS = ["Aberto", "EmAndamento", "AguardandoCliente", "Resolvido", "Fechado"];

const ROTULO_STATUS = {
  Aberto: "Aberto",
  EmAndamento: "Em andamento",
  AguardandoCliente: "Aguardando cliente",
  Resolvido: "Resolvido",
  Fechado: "Fechado",
};

// Máquina de estados: só é possível ir de um status para os listados aqui.
const TRANSICOES = {
  Aberto: [{ para: "EmAndamento", rotulo: "Assumir chamado" }],
  EmAndamento: [
    { para: "AguardandoCliente", rotulo: "Aguardar cliente", pedeMotivo: true },
    { para: "Resolvido", rotulo: "Resolver" },
  ],
  AguardandoCliente: [{ para: "EmAndamento", rotulo: "Retomar atendimento" }],
  Resolvido: [
    { para: "Fechado", rotulo: "Fechar chamado" },
    { para: "EmAndamento", rotulo: "Reabrir" },
  ],
  Fechado: [],
};

// Operador logado no mock. Não há autenticação — é só a autoria das interações.
const OPERADOR = "Marina Alves";

/* ------------------------------------------------------------------ *
 * Dados mockados
 * Os prazos já chegam calculados (o back-end é quem conta minutos úteis).
 * Aqui eles são só deslocamentos a partir do carregamento, para o
 * protótipo sempre ter chamados no prazo, no limite e atrasados.
 * ------------------------------------------------------------------ */

const BASE = Date.now();
const ts = (min) => new Date(BASE + min * 60000).toISOString();

const CHAMADOS_MOCK = [
  {
    id: "c1",
    numero: "CH-2419",
    titulo: "Impressora fiscal parou de emitir cupom",
    descricao:
      "Desde a virada do turno da manhã a impressora do caixa 2 aceita o comando, corta o papel, mas sai em branco. O caixa 1 opera normalmente com o mesmo servidor.",
    cliente: "Farmácia Vida",
    solicitante: "Cleide Barros",
    responsavel: "Rafael Nogueira",
    categoria: "Hardware",
    prioridade: "Urgente",
    status: "EmAndamento",
    criadoEm: ts(-320),
    prazoRespostaEm: ts(-290),
    prazoResolucaoEm: ts(-45),
    primeiraRespostaEm: ts(-301),
    resolvidoEm: null,
  },
  {
    id: "c2",
    numero: "CH-2418",
    titulo: "VPN cai a cada 10 minutos no escritório de Fortaleza",
    descricao:
      "Quatro estações perdem a conexão com o servidor de arquivos em intervalos regulares. Reconecta sozinho depois de alguns segundos, mas derruba quem está editando planilha em rede.",
    cliente: "Transportes Andrade",
    solicitante: "Douglas Marinho",
    responsavel: "Marina Alves",
    categoria: "Rede",
    prioridade: "Alta",
    status: "EmAndamento",
    criadoEm: ts(-140),
    prazoRespostaEm: ts(-110),
    prazoResolucaoEm: ts(25),
    primeiraRespostaEm: ts(-118),
    resolvidoEm: null,
  },
  {
    id: "c3",
    numero: "CH-2417",
    titulo: "Liberar acesso ao ERP para colaborador novo",
    descricao:
      "Colaborador começa na segunda no setor de compras. Precisa do perfil padrão de compras, sem acesso a aprovação de pagamento.",
    cliente: "Metalúrgica Kron",
    solicitante: "Patrícia Lemos",
    responsavel: "Tiago Prado",
    categoria: "Acessos",
    prioridade: "Normal",
    status: "Aberto",
    criadoEm: ts(-25),
    prazoRespostaEm: ts(35),
    prazoResolucaoEm: ts(400),
    primeiraRespostaEm: null,
    resolvidoEm: null,
  },
  {
    id: "c4",
    numero: "CH-2416",
    titulo: "E-mails do domínio caindo na caixa de spam dos clientes",
    descricao:
      "Vários destinatários externos relataram que as mensagens da equipe comercial vão direto para o lixo eletrônico. Começou depois da migração de servidor.",
    cliente: "Colégio São Bento",
    solicitante: "Henrique Sales",
    responsavel: "Marina Alves",
    categoria: "E-mail",
    prioridade: "Alta",
    status: "AguardandoCliente",
    criadoEm: ts(-1500),
    prazoRespostaEm: ts(-1440),
    prazoResolucaoEm: ts(90),
    primeiraRespostaEm: ts(-1461),
    resolvidoEm: null,
  },
  {
    id: "c5",
    numero: "CH-2415",
    titulo: "Backup do servidor de arquivos falhou três noites seguidas",
    descricao:
      "O agente registra erro de espaço no destino, mas o volume aparece com 400 GB livres no painel. Nenhuma restauração foi testada desde então.",
    cliente: "Clínica Bem-Estar",
    solicitante: "Ana Paula Freire",
    responsavel: null,
    categoria: "Backup",
    prioridade: "Urgente",
    status: "Aberto",
    criadoEm: ts(-38),
    prazoRespostaEm: ts(6),
    prazoResolucaoEm: ts(280),
    primeiraRespostaEm: null,
    resolvidoEm: null,
  },
  {
    id: "c6",
    numero: "CH-2414",
    titulo: "Trocar toner da impressora do segundo andar",
    descricao: "Impressão saindo falhada no meio da página. Já foi feita a limpeza dos cabeçotes.",
    cliente: "Transportes Andrade",
    solicitante: "Lúcia Damasceno",
    responsavel: "Tiago Prado",
    categoria: "Hardware",
    prioridade: "Baixa",
    status: "EmAndamento",
    criadoEm: ts(-2880),
    prazoRespostaEm: ts(-2640),
    prazoResolucaoEm: ts(1200),
    primeiraRespostaEm: ts(-2700),
    resolvidoEm: null,
  },
  {
    id: "c7",
    numero: "CH-2413",
    titulo: "Lentidão no PDV nos horários de pico",
    descricao:
      "Entre 11h e 13h a finalização da venda demora até 20 segundos. Fora desse intervalo o tempo é normal.",
    cliente: "Padaria Estrela",
    solicitante: "Marcos Vinícius Reis",
    responsavel: "Rafael Nogueira",
    categoria: "Software",
    prioridade: "Normal",
    status: "Resolvido",
    criadoEm: ts(-5760),
    prazoRespostaEm: ts(-5690),
    prazoResolucaoEm: ts(-1200),
    primeiraRespostaEm: ts(-5701),
    resolvidoEm: ts(-1440),
  },
  {
    id: "c8",
    numero: "CH-2412",
    titulo: "Erro de certificado ao faturar NF-e",
    descricao:
      "O sistema recusa a assinatura com mensagem de certificado inválido. Emissão parada desde a manhã.",
    cliente: "Metalúrgica Kron",
    solicitante: "Patrícia Lemos",
    responsavel: "Marina Alves",
    categoria: "Software",
    prioridade: "Alta",
    status: "Fechado",
    criadoEm: ts(-10000),
    prazoRespostaEm: ts(-9940),
    prazoResolucaoEm: ts(-8000),
    primeiraRespostaEm: ts(-9951),
    resolvidoEm: ts(-7800),
  },
  {
    id: "c9",
    numero: "CH-2411",
    titulo: "Instalar catraca de acesso na filial nova",
    descricao:
      "Equipamento já entregue no local. Falta definir com o cliente o ponto de rede e a alimentação elétrica próximos à recepção.",
    cliente: "Colégio São Bento",
    solicitante: "Henrique Sales",
    responsavel: "Tiago Prado",
    categoria: "Infraestrutura",
    prioridade: "Normal",
    status: "AguardandoCliente",
    criadoEm: ts(-4300),
    prazoRespostaEm: ts(-4180),
    prazoResolucaoEm: ts(2600),
    primeiraRespostaEm: ts(-4201),
    resolvidoEm: null,
  },
  {
    id: "c10",
    numero: "CH-2410",
    titulo: "Eco nas chamadas externas da telefonia IP",
    descricao:
      "Só nas ligações para números externos. Ramal para ramal o áudio está limpo. Ocorre em todos os aparelhos do setor comercial.",
    cliente: "Clínica Bem-Estar",
    solicitante: "Ana Paula Freire",
    responsavel: "Rafael Nogueira",
    categoria: "Telefonia",
    prioridade: "Normal",
    status: "EmAndamento",
    criadoEm: ts(-600),
    prazoRespostaEm: ts(-520),
    prazoResolucaoEm: ts(-15),
    primeiraRespostaEm: ts(-541),
    resolvidoEm: null,
  },
];

const INTERACOES_MOCK = [
  {
    id: "i1",
    chamadoId: "c1",
    autor: "Cleide Barros",
    tipo: "comentario",
    mensagem:
      "Abrimos o caixa 2 às 7h e desde a primeira venda o cupom sai em branco. Estamos desviando tudo para o caixa 1 e a fila está grande.",
    interna: false,
    criadoEm: ts(-320),
  },
  {
    id: "i2",
    chamadoId: "c1",
    autor: "Rafael Nogueira",
    tipo: "comentario",
    mensagem:
      "Cleide, já estou com o chamado. Pode desligar a impressora da tomada por 30 segundos e ligar de novo enquanto verifico o driver aqui?",
    interna: false,
    criadoEm: ts(-301),
  },
  {
    id: "i3",
    chamadoId: "c1",
    autor: "Rafael Nogueira",
    tipo: "nota_interna",
    mensagem:
      "Bobina é da remessa antiga que já deu problema na Padaria Estrela. Se o teste de impressão sair em branco também, é papel térmico vencido e não driver.",
    interna: true,
    criadoEm: ts(-240),
  },
  {
    id: "i4",
    chamadoId: "c1",
    autor: "Cleide Barros",
    tipo: "comentario",
    mensagem: "Desliguei e liguei, continua igual. Testei outra bobina que tinha aqui e também saiu em branco.",
    interna: false,
    criadoEm: ts(-150),
  },
  {
    id: "i5",
    chamadoId: "c2",
    autor: "Douglas Marinho",
    tipo: "comentario",
    mensagem: "A conexão cai bem na hora de salvar a planilha. Já perdemos trabalho duas vezes hoje.",
    interna: false,
    criadoEm: ts(-140),
  },
  {
    id: "i6",
    chamadoId: "c2",
    autor: "Marina Alves",
    tipo: "comentario",
    mensagem:
      "Douglas, identifiquei quedas do túnel no log do concentrador. Vou trocar o perfil de renegociação de chave e acompanhar por uma hora.",
    interna: false,
    criadoEm: ts(-118),
  },
  {
    id: "i7",
    chamadoId: "c2",
    autor: "Marina Alves",
    tipo: "nota_interna",
    mensagem: "Firmware do concentrador está duas versões atrás. Agendar atualização fora do horário comercial.",
    interna: true,
    criadoEm: ts(-95),
  },
  {
    id: "i8",
    chamadoId: "c4",
    autor: "Henrique Sales",
    tipo: "comentario",
    mensagem: "Três pais responderam que só acharam nosso comunicado no spam. Isso está atrapalhando a matrícula.",
    interna: false,
    criadoEm: ts(-1500),
  },
  {
    id: "i9",
    chamadoId: "c4",
    autor: "Marina Alves",
    tipo: "comentario",
    mensagem:
      "Henrique, o registro de SPF está apontando para o servidor antigo. Preciso do cabeçalho completo de um e-mail que caiu no spam para confirmar antes de alterar o DNS.",
    interna: false,
    criadoEm: ts(-1461),
  },
  {
    id: "i10",
    chamadoId: "c4",
    autor: "Marina Alves",
    tipo: "nota_interna",
    mensagem: "DKIM também não foi migrado. Ajustar os dois de uma vez para não pedir nova propagação depois.",
    interna: true,
    criadoEm: ts(-1450),
  },
  {
    id: "i11",
    chamadoId: "c5",
    autor: "Ana Paula Freire",
    tipo: "comentario",
    mensagem: "O relatório do backup chegou com falha nas últimas três noites. Ninguém aqui mexeu no servidor.",
    interna: false,
    criadoEm: ts(-38),
  },
  {
    id: "i12",
    chamadoId: "c9",
    autor: "Tiago Prado",
    tipo: "comentario",
    mensagem:
      "Henrique, a catraca chegou. Preciso que vocês confirmem em qual parede vai ficar, para eu levar o material de rede certo na visita.",
    interna: false,
    criadoEm: ts(-4201),
  },
  {
    id: "i13",
    chamadoId: "c10",
    autor: "Rafael Nogueira",
    tipo: "comentario",
    mensagem: "Ana Paula, ajustei o cancelamento de eco no gateway. Podem fazer duas ou três ligações de teste?",
    interna: false,
    criadoEm: ts(-541),
  },
  {
    id: "i14",
    chamadoId: "c10",
    autor: "Rafael Nogueira",
    tipo: "nota_interna",
    mensagem: "Se persistir, o problema é da operadora e vamos precisar abrir chamado no suporte do tronco SIP.",
    interna: true,
    criadoEm: ts(-300),
  },
  {
    id: "i15",
    chamadoId: "c7",
    autor: "Rafael Nogueira",
    tipo: "comentario",
    mensagem:
      "Marcos, o índice da tabela de vendas estava corrompido. Reconstruímos e o tempo de finalização voltou para menos de 2 segundos no pico.",
    interna: false,
    criadoEm: ts(-1440),
  },
];

const PAUSAS_MOCK = [
  {
    id: "p1",
    chamadoId: "c4",
    motivo: "Aguardando o cliente enviar o cabeçalho completo de um e-mail marcado como spam",
    iniciadaEm: ts(-180),
    encerradaEm: null,
  },
  {
    id: "p2",
    chamadoId: "c9",
    motivo: "Aguardando o cliente definir o ponto de instalação e liberar acesso da equipe elétrica",
    iniciadaEm: ts(-2880),
    encerradaEm: null,
  },
  {
    id: "p3",
    chamadoId: "c2",
    motivo: "Aguardando autorização do cliente para reiniciar o concentrador",
    iniciadaEm: ts(-100),
    encerradaEm: ts(-70),
  },
];

/* ------------------------------------------------------------------ *
 * Tempo — nunca exibimos timestamp cru, só duração relativa
 * ------------------------------------------------------------------ */

const MIN = 60000;

function duracao(ms) {
  const totalMin = Math.round(ms / MIN);
  if (totalMin < 1) return "menos de 1min";
  if (totalMin < 60) return `${totalMin}min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h < 24) return m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
  const d = Math.floor(h / 24);
  const hr = h % 24;
  return hr ? `${d}d ${hr}h` : `${d}d`;
}

function haQuantoTempo(iso, agora) {
  const delta = agora - new Date(iso).getTime();
  if (delta < MIN) return "agora mesmo";
  return `há ${duracao(delta)}`;
}

/**
 * Traduz o estado de SLA de um chamado para exibição.
 * tom: "atrasado" | "critico" | "normal" | "pausado" | "encerrado"
 */
function estadoSla(chamado, pausaAtiva, agora) {
  if (chamado.status === "Resolvido" || chamado.status === "Fechado") {
    const dentroDoPrazo =
      chamado.resolvidoEm &&
      new Date(chamado.resolvidoEm).getTime() <= new Date(chamado.prazoResolucaoEm).getTime();
    return {
      tom: "encerrado",
      alvo: "Resolução",
      texto: chamado.resolvidoEm
        ? `${dentroDoPrazo ? "no prazo" : "com atraso"}, ${haQuantoTempo(chamado.resolvidoEm, agora)}`
        : "encerrado",
      progresso: null,
    };
  }

  // Aguardando cliente nunca mostra contagem regressiva.
  if (chamado.status === "AguardandoCliente") {
    return {
      tom: "pausado",
      alvo: "Prazo pausado",
      texto: pausaAtiva ? `pausado ${duracao(agora - new Date(pausaAtiva.iniciadaEm).getTime())}` : "pausado",
      progresso: null,
    };
  }

  const medindoResposta = !chamado.primeiraRespostaEm;
  const alvoEm = medindoResposta ? chamado.prazoRespostaEm : chamado.prazoResolucaoEm;
  const alvo = medindoResposta ? "Resposta" : "Resolução";
  const restante = new Date(alvoEm).getTime() - agora;
  const janela = new Date(alvoEm).getTime() - new Date(chamado.criadoEm).getTime();

  if (restante <= 0) {
    return { tom: "atrasado", alvo, texto: `atrasado ${duracao(-restante)}`, progresso: 1 };
  }

  const fracaoRestante = janela > 0 ? restante / janela : 0;
  return {
    tom: fracaoRestante < 0.2 ? "critico" : "normal",
    alvo,
    texto: `vence em ${duracao(restante)}`,
    progresso: Math.min(1, Math.max(0, 1 - fracaoRestante)),
  };
}

const TEXTO_SLA = {
  atrasado: "text-atrasado",
  critico: "text-critico",
  normal: "text-tinta-media",
  pausado: "text-tinta-fraca",
  encerrado: "text-tinta-fraca",
};

const PONTO_SLA = {
  atrasado: "bg-atrasado",
  critico: "bg-critico",
  normal: "bg-borda-forte",
  encerrado: "bg-borda",
};

/* ------------------------------------------------------------------ *
 * Peças de interface
 * ------------------------------------------------------------------ */

function iniciais(nome) {
  const partes = String(nome).trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
}

function Avatar({ nome }) {
  if (!nome) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-dashed border-borda-forte text-xs text-tinta-fraca"
      >
        ·
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fundo text-xs font-medium text-tinta-media ring-1 ring-borda ring-inset"
    >
      {iniciais(nome)}
    </span>
  );
}

function IndicadorSla({ estado }) {
  if (estado.tom === "pausado") {
    return (
      <span className="inline-flex items-center gap-1.5 tabular-nums text-tinta-fraca">
        <PauseCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {estado.texto}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-2 tabular-nums ${TEXTO_SLA[estado.tom]}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${PONTO_SLA[estado.tom]}`} aria-hidden="true" />
      <span className={estado.tom === "atrasado" ? "font-medium" : ""}>{estado.texto}</span>
    </span>
  );
}

function EtiquetaStatus({ status }) {
  const estilo = {
    Aberto: "border-borda-forte text-tinta-media",
    EmAndamento: "border-transparent bg-tinta text-white",
    AguardandoCliente: "border-borda text-tinta-fraca",
    Resolvido: "border-borda text-tinta-fraca",
    Fechado: "border-transparent bg-fundo text-tinta-fraca",
  }[status];
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs ${estilo}`}>
      {ROTULO_STATUS[status]}
    </span>
  );
}

function EtiquetaPrioridade({ prioridade }) {
  const ponto = {
    Baixa: "bg-borda-forte",
    Normal: "bg-tinta-fraca",
    Alta: "bg-tinta-media",
    Urgente: "bg-atrasado",
  }[prioridade];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-tinta-media">
      <span className={`h-1.5 w-1.5 rounded-full ${ponto}`} aria-hidden="true" />
      {prioridade}
    </span>
  );
}

function CartaoMetrica({ rotulo, valor, ativo, destaque, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`cursor-pointer rounded-lg border bg-superficie px-4 py-3 text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2 ${
        ativo ? "border-tinta" : "border-borda hover:border-borda-forte"
      }`}
    >
      <div className="text-xs text-tinta-fraca">{rotulo}</div>
      <div
        className={`mt-1 text-2xl font-semibold tabular-nums tracking-tight ${
          destaque && valor > 0 ? "text-atrasado" : "text-tinta"
        }`}
      >
        {valor}
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ *
 * Dashboard
 * ------------------------------------------------------------------ */

function Dashboard({ chamados, pausaAtivaDe, agora, filtros, setFiltros, aoAbrir }) {
  const comSla = useMemo(
    () => chamados.map((c) => ({ chamado: c, sla: estadoSla(c, pausaAtivaDe(c.id), agora) })),
    [chamados, agora, pausaAtivaDe]
  );

  const metricas = useMemo(
    () => ({
      abertos: chamados.filter((c) => c.status === "Aberto").length,
      andamento: chamados.filter((c) => c.status === "EmAndamento").length,
      vencendo: comSla.filter((l) => l.sla.tom === "critico").length,
      atrasados: comSla.filter((l) => l.sla.tom === "atrasado").length,
    }),
    [chamados, comSla]
  );

  const lista = useMemo(() => {
    const termo = filtros.busca.trim().toLowerCase();
    const peso = { atrasado: 0, critico: 1, normal: 2, pausado: 3, encerrado: 4 };
    return comSla
      .filter(({ chamado, sla }) => {
        if (filtros.status !== "todos" && chamado.status !== filtros.status) return false;
        if (filtros.prioridade !== "todas" && chamado.prioridade !== filtros.prioridade) return false;
        if (filtros.sla !== "todos" && sla.tom !== filtros.sla) return false;
        if (!termo) return true;
        return [chamado.numero, chamado.titulo, chamado.cliente, chamado.solicitante, chamado.categoria]
          .join(" ")
          .toLowerCase()
          .includes(termo);
      })
      .sort((a, b) => {
        if (peso[a.sla.tom] !== peso[b.sla.tom]) return peso[a.sla.tom] - peso[b.sla.tom];
        return new Date(a.chamado.prazoResolucaoEm) - new Date(b.chamado.prazoResolucaoEm);
      });
  }, [comSla, filtros]);

  const filtroAtivo =
    filtros.status !== "todos" || filtros.prioridade !== "todas" || filtros.sla !== "todos" || filtros.busca !== "";

  const limpar = () => setFiltros({ status: "todos", prioridade: "todas", sla: "todos", busca: "" });

  const alternar = (chave, valor) =>
    setFiltros((f) => ({
      ...f,
      status: chave === "status" ? (f.status === valor ? "todos" : valor) : "todos",
      sla: chave === "sla" ? (f.sla === valor ? "todos" : valor) : "todos",
    }));

  const controle =
    "cursor-pointer rounded-md border border-borda bg-superficie px-2.5 py-1.5 text-sm text-tinta-media transition-colors duration-150 hover:border-borda-forte focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <CartaoMetrica
          rotulo="Abertos"
          valor={metricas.abertos}
          ativo={filtros.status === "Aberto"}
          onClick={() => alternar("status", "Aberto")}
        />
        <CartaoMetrica
          rotulo="Em andamento"
          valor={metricas.andamento}
          ativo={filtros.status === "EmAndamento"}
          onClick={() => alternar("status", "EmAndamento")}
        />
        <CartaoMetrica
          rotulo="Próximos do prazo"
          valor={metricas.vencendo}
          ativo={filtros.sla === "critico"}
          onClick={() => alternar("sla", "critico")}
        />
        <CartaoMetrica
          rotulo="Atrasados"
          valor={metricas.atrasados}
          destaque
          ativo={filtros.sla === "atrasado"}
          onClick={() => alternar("sla", "atrasado")}
        />
      </div>

      <section className="mt-6 overflow-hidden rounded-lg border border-borda bg-superficie">
        <div className="flex flex-wrap items-center gap-2 border-b border-borda px-3 py-2.5">
          <label htmlFor="filtro-status" className="sr-only">
            Filtrar por status
          </label>
          <select
            id="filtro-status"
            value={filtros.status}
            onChange={(e) => setFiltros((f) => ({ ...f, status: e.target.value }))}
            className={controle}
          >
            <option value="todos">Todos os status</option>
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {ROTULO_STATUS[s]}
              </option>
            ))}
          </select>

          <label htmlFor="filtro-prioridade" className="sr-only">
            Filtrar por prioridade
          </label>
          <select
            id="filtro-prioridade"
            value={filtros.prioridade}
            onChange={(e) => setFiltros((f) => ({ ...f, prioridade: e.target.value }))}
            className={controle}
          >
            <option value="todas">Todas as prioridades</option>
            {PRIORIDADES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <span className="ml-auto text-xs tabular-nums text-tinta-fraca">
            {lista.length} de {chamados.length}
          </span>

          {filtroAtivo && (
            <button
              type="button"
              onClick={limpar}
              className="cursor-pointer rounded-md px-2 py-1 text-xs text-tinta-fraca transition-colors duration-150 hover:bg-fundo hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {lista.length === 0 ? (
          <div className="px-4 py-20 text-center">
            <Inbox className="mx-auto h-6 w-6 text-borda-forte" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-3 text-sm text-tinta-media">Nenhum chamado corresponde a esses filtros.</p>
            <button
              type="button"
              onClick={limpar}
              className="mt-4 cursor-pointer rounded-md border border-borda px-3 py-1.5 text-sm text-tinta-media transition-colors duration-150 hover:border-borda-forte hover:bg-fundo focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-borda text-left text-xs uppercase tracking-wide text-tinta-fraca">
                  <th scope="col" className="py-2 pl-4 pr-3 font-medium">
                    Chamado
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Cliente
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Responsável
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Prioridade
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Status
                  </th>
                  <th scope="col" className="py-2 pl-3 pr-4 font-medium">
                    SLA
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.map(({ chamado, sla }) => (
                  <tr
                    key={chamado.id}
                    tabIndex={0}
                    aria-label={`Abrir ${chamado.numero}: ${chamado.titulo}`}
                    onClick={() => aoAbrir(chamado.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        aoAbrir(chamado.id);
                      }
                    }}
                    className="cursor-pointer border-b border-borda transition-colors duration-150 last:border-0 hover:bg-fundo focus:outline-none focus-visible:bg-fundo focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tinta"
                  >
                    {/* max-w-0 + w-full faz o título truncar em vez de quebrar a linha */}
                    <td
                      className={`w-full max-w-0 py-2.5 pl-4 pr-3 ${
                        sla.tom === "atrasado" ? "border-l-2 border-atrasado" : "border-l-2 border-transparent"
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="shrink-0 font-mono text-xs text-tinta-fraca">{chamado.numero}</span>
                        <span className="truncate font-medium text-tinta">{chamado.titulo}</span>
                      </div>
                      <div className="mt-0.5 truncate text-xs text-tinta-fraca">
                        {chamado.categoria} · aberto {haQuantoTempo(chamado.criadoEm, agora)}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-tinta-media">{chamado.cliente}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="flex items-center gap-2">
                        <Avatar nome={chamado.responsavel} />
                        <span className={chamado.responsavel ? "text-tinta-media" : "text-tinta-fraca"}>
                          {chamado.responsavel ?? "Não atribuído"}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <EtiquetaPrioridade prioridade={chamado.prioridade} />
                    </td>
                    <td className="px-3 py-2.5">
                      <EtiquetaStatus status={chamado.status} />
                    </td>
                    <td className="whitespace-nowrap py-2.5 pl-3 pr-4">
                      <IndicadorSla estado={sla} />
                      <div className="mt-0.5 text-xs text-tinta-fraca">{sla.alvo}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Detalhe do chamado
 * ------------------------------------------------------------------ */

function ReguaSla({ estado }) {
  if (estado.progresso === null) return null;
  const cor = { atrasado: "bg-atrasado", critico: "bg-critico", normal: "bg-tinta-fraca" }[estado.tom] ?? "bg-borda";
  return (
    <div className="relative mt-3 h-1 w-full rounded-full bg-borda" aria-hidden="true">
      <div
        className={`absolute inset-y-0 left-0 rounded-full transition-all duration-300 ${cor}`}
        style={{ width: `${Math.round(estado.progresso * 100)}%` }}
      />
      {/* marca dos 20% restantes — o ponto em que o prazo passa a ser crítico */}
      <div className="absolute -top-1 h-3 w-px bg-borda-forte" style={{ left: "80%" }} />
    </div>
  );
}

function LinhaDado({ rotulo, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-tinta-fraca">{rotulo}</dt>
      <dd className="mt-1 text-sm text-tinta-media">{children}</dd>
    </div>
  );
}

function Detalhe({ chamado, interacoes, pausas, pausaAtiva, agora, aoVoltar, aoTransicionar, aoInteragir }) {
  const [texto, setTexto] = useState("");
  const [interna, setInterna] = useState(false);
  const [motivoAberto, setMotivoAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");

  const sla = estadoSla(chamado, pausaAtiva, agora);
  const acoes = TRANSICOES[chamado.status];

  const eventos = useMemo(() => {
    const lista = [{ chave: "abertura", tipo: "abertura", em: chamado.criadoEm }];
    interacoes.forEach((i) => lista.push({ chave: `i-${i.id}`, tipo: "interacao", em: i.criadoEm, dado: i }));
    pausas.forEach((p) => {
      lista.push({ chave: `pi-${p.id}`, tipo: "pausa_inicio", em: p.iniciadaEm, dado: p });
      if (p.encerradaEm) lista.push({ chave: `pf-${p.id}`, tipo: "pausa_fim", em: p.encerradaEm, dado: p });
    });
    return lista.sort((a, b) => new Date(a.em) - new Date(b.em));
  }, [chamado, interacoes, pausas]);

  const enviar = () => {
    if (!texto.trim()) {
      setErro("Escreva a mensagem antes de adicionar.");
      return;
    }
    aoInteragir(chamado.id, texto.trim(), interna);
    setTexto("");
    setErro("");
  };

  const confirmarPausa = () => {
    if (!motivo.trim()) {
      setErro("Informe o que estamos esperando do cliente.");
      return;
    }
    aoTransicionar(chamado, "AguardandoCliente", motivo.trim());
    setMotivo("");
    setMotivoAberto(false);
    setErro("");
  };

  const botaoPrimario =
    "cursor-pointer rounded-md bg-tinta px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-tinta-media focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2";
  const botaoSecundario =
    "cursor-pointer rounded-md border border-borda px-3 py-1.5 text-sm text-tinta-media transition-colors duration-150 hover:border-borda-forte hover:bg-fundo focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={aoVoltar}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-tinta-fraca transition-colors duration-150 hover:bg-fundo hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Chamados
      </button>

      <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <article className="rounded-lg border border-borda bg-superficie">
            <div className="border-b border-borda px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-tinta-fraca">{chamado.numero}</span>
                <EtiquetaStatus status={chamado.status} />
                <EtiquetaPrioridade prioridade={chamado.prioridade} />
              </div>
              <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-tinta">{chamado.titulo}</h1>
              <p className="mt-3 text-sm leading-relaxed text-tinta-media">{chamado.descricao}</p>
            </div>

            {/* Ações permitidas pelo status atual */}
            <div className="flex flex-wrap items-center gap-2 px-5 py-3">
              {acoes.length === 0 ? (
                <span className="inline-flex items-center gap-1.5 text-sm text-tinta-fraca">
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Chamado fechado. Nenhuma ação disponível.
                </span>
              ) : (
                acoes.map((acao) => (
                  <button
                    key={acao.para}
                    type="button"
                    onClick={() => {
                      setErro("");
                      if (acao.pedeMotivo) setMotivoAberto(true);
                      else aoTransicionar(chamado, acao.para);
                    }}
                    className={
                      acao.para === "Resolvido" || acao.para === "EmAndamento" ? botaoPrimario : botaoSecundario
                    }
                  >
                    {acao.rotulo}
                  </button>
                ))
              )}
            </div>

            {motivoAberto && (
              <div className="border-t border-borda bg-fundo px-5 py-4">
                <label htmlFor="motivo-pausa" className="text-xs uppercase tracking-wide text-tinta-fraca">
                  O que estamos esperando do cliente?
                </label>
                <input
                  id="motivo-pausa"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex.: autorização para a janela de manutenção"
                  className="mt-1.5 w-full rounded-md border border-borda bg-superficie px-3 py-2 text-sm text-tinta placeholder-tinta-fraca focus:border-borda-forte focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                />
                <p className="mt-1.5 text-xs text-tinta-fraca">
                  O prazo para de correr e volta de onde parou quando o atendimento for retomado.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button type="button" onClick={confirmarPausa} className={botaoPrimario}>
                    Pausar prazo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMotivoAberto(false);
                      setMotivo("");
                      setErro("");
                    }}
                    className="cursor-pointer rounded-md px-2 py-1.5 text-sm text-tinta-fraca transition-colors duration-150 hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </article>

          {/* Linha do tempo */}
          <section className="mt-6">
            <h2 className="text-xs uppercase tracking-wide text-tinta-fraca">Linha do tempo</h2>
            <ol className="relative mt-3">
              <div className="absolute bottom-4 left-3 top-4 w-px bg-borda" aria-hidden="true" />

              {eventos.map((evento) => {
                if (evento.tipo === "abertura") {
                  return (
                    <li key={evento.chave} className="relative flex items-center gap-3 pb-4 pl-9">
                      <span className="absolute left-0 flex h-6 w-6 items-center justify-center rounded-full bg-fundo ring-1 ring-borda ring-inset">
                        <span className="h-1.5 w-1.5 rounded-full bg-borda-forte" aria-hidden="true" />
                      </span>
                      <span className="text-sm text-tinta-fraca">
                        Chamado aberto por {chamado.solicitante} {haQuantoTempo(evento.em, agora)}
                      </span>
                    </li>
                  );
                }

                if (evento.tipo === "pausa_inicio" || evento.tipo === "pausa_fim") {
                  const iniciando = evento.tipo === "pausa_inicio";
                  return (
                    <li key={evento.chave} className="relative flex items-start gap-3 pb-4 pl-9">
                      <span className="absolute left-0 flex h-6 w-6 items-center justify-center rounded-full bg-superficie ring-1 ring-borda ring-inset">
                        <PauseCircle className="h-3.5 w-3.5 text-tinta-fraca" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-6 text-tinta-fraca">
                        {iniciando
                          ? `Prazo pausado ${haQuantoTempo(evento.em, agora)} — ${evento.dado.motivo}`
                          : `Prazo retomado ${haQuantoTempo(evento.em, agora)}`}
                      </span>
                    </li>
                  );
                }

                const i = evento.dado;
                return (
                  <li key={evento.chave} className="relative pb-4 pl-9">
                    <span className="absolute left-0 top-0">
                      <Avatar nome={i.autor} />
                    </span>
                    <div
                      className={`rounded-lg border px-4 py-3 ${
                        i.interna ? "border-dashed border-borda-forte bg-fundo" : "border-borda bg-superficie"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-tinta">{i.autor}</span>
                        {i.interna ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-borda-forte px-2 py-0.5 text-xs text-tinta-media">
                            <Lock className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                            Nota interna
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-tinta-fraca">
                            <MessageSquare className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                            Comentário
                          </span>
                        )}
                        <span className="ml-auto text-xs text-tinta-fraca">{haQuantoTempo(i.criadoEm, agora)}</span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-tinta-media">{i.mensagem}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Nova interação */}
            {chamado.status !== "Fechado" && (
              <div className="mt-2 rounded-lg border border-borda bg-superficie p-3">
                <label htmlFor="nova-interacao" className="sr-only">
                  Nova interação
                </label>
                <textarea
                  id="nova-interacao"
                  value={texto}
                  onChange={(e) => {
                    setTexto(e.target.value);
                    if (erro) setErro("");
                  }}
                  rows={3}
                  placeholder={interna ? "Nota visível apenas para a equipe" : "Resposta para o solicitante"}
                  className="w-full resize-none rounded-md border border-borda px-3 py-2 text-sm text-tinta placeholder-tinta-fraca focus:border-borda-forte focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
                />
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="marcar-interna"
                    className="inline-flex cursor-pointer items-center gap-2 text-sm text-tinta-media"
                  >
                    <input
                      id="marcar-interna"
                      type="checkbox"
                      checked={interna}
                      onChange={(e) => setInterna(e.target.checked)}
                      className="h-4 w-4 cursor-pointer rounded border-borda-forte accent-neutral-900"
                    />
                    Nota interna
                  </label>
                  {erro && (
                    <span role="alert" className="text-sm text-atrasado">
                      {erro}
                    </span>
                  )}
                  <button type="button" onClick={enviar} className={`ml-auto ${botaoPrimario}`}>
                    Adicionar
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Painel lateral */}
        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-lg border border-borda bg-superficie px-5 py-4">
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-tinta-fraca">
              {sla.tom === "atrasado" ? (
                <AlertTriangle className="h-3.5 w-3.5 text-atrasado" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Timer className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              )}
              {sla.alvo}
            </div>
            <div className="mt-2 text-base">
              <IndicadorSla estado={sla} />
            </div>
            <ReguaSla estado={sla} />

            {pausaAtiva && <p className="mt-3 text-xs leading-relaxed text-tinta-fraca">{pausaAtiva.motivo}</p>}

            {chamado.primeiraRespostaEm ? (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-tinta-fraca">
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Primeira resposta {haQuantoTempo(chamado.primeiraRespostaEm, agora)}
              </p>
            ) : (
              chamado.status !== "AguardandoCliente" && (
                <p className="mt-3 text-xs text-tinta-fraca">Sem primeira resposta registrada.</p>
              )
            )}
          </div>

          <div className="rounded-lg border border-borda bg-superficie px-5 py-4">
            <dl className="space-y-4">
              <LinhaDado rotulo="Cliente">{chamado.cliente}</LinhaDado>
              <LinhaDado rotulo="Solicitante">{chamado.solicitante}</LinhaDado>
              <LinhaDado rotulo="Responsável">
                <span className="flex items-center gap-2">
                  <Avatar nome={chamado.responsavel} />
                  <span className={chamado.responsavel ? "" : "text-tinta-fraca"}>
                    {chamado.responsavel ?? "Não atribuído"}
                  </span>
                </span>
              </LinhaDado>
              <LinhaDado rotulo="Categoria">{chamado.categoria}</LinhaDado>
              <LinhaDado rotulo="Aberto">{haQuantoTempo(chamado.criadoEm, agora)}</LinhaDado>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Novo chamado
 * ------------------------------------------------------------------ */

function NovoChamado({ aoCriar, aoCancelar }) {
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    cliente: "",
    solicitante: "",
    responsavel: "",
    categoria: "",
    prioridade: "Normal",
  });
  const [erros, setErros] = useState({});

  const campo = (nome) => ({
    id: `campo-${nome}`,
    value: form[nome],
    "aria-invalid": erros[nome] ? true : undefined,
    "aria-describedby": erros[nome] ? `erro-${nome}` : undefined,
    onChange: (e) => {
      setForm((f) => ({ ...f, [nome]: e.target.value }));
      setErros((x) => ({ ...x, [nome]: undefined }));
    },
  });

  const enviar = () => {
    const novos = {};
    if (!form.titulo.trim()) novos.titulo = "Informe o título do chamado.";
    if (!form.descricao.trim()) novos.descricao = "Descreva o problema para a equipe conseguir atender.";
    if (!form.cliente.trim()) novos.cliente = "Informe o cliente.";
    if (!form.solicitante.trim()) novos.solicitante = "Informe quem está solicitando.";
    setErros(novos);
    if (Object.keys(novos).length === 0) aoCriar(form);
  };

  const classeInput = (nome) =>
    `mt-1.5 w-full rounded-md border bg-superficie px-3 py-2 text-sm text-tinta placeholder-tinta-fraca transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta ${
      erros[nome] ? "border-atrasado" : "border-borda focus:border-borda-forte"
    }`;

  const rotulo = "text-xs uppercase tracking-wide text-tinta-fraca";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={aoCancelar}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-tinta-fraca transition-colors duration-150 hover:bg-fundo hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Chamados
      </button>

      <div className="mt-4 max-w-2xl rounded-lg border border-borda bg-superficie">
        <div className="border-b border-borda px-5 py-4">
          <h1 className="text-lg font-semibold tracking-tight text-tinta">Novo chamado</h1>
          <p className="mt-1 text-sm text-tinta-fraca">
            Os prazos de resposta e resolução são calculados em minutos úteis assim que o chamado é registrado.
          </p>
        </div>

        <div className="space-y-5 px-5 py-5">
          <div>
            <label htmlFor="campo-titulo" className={rotulo}>
              Título
            </label>
            <input {...campo("titulo")} placeholder="Resuma o problema em uma linha" className={classeInput("titulo")} />
            {erros.titulo && (
              <p id="erro-titulo" className="mt-1.5 text-xs text-atrasado">
                {erros.titulo}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="campo-descricao" className={rotulo}>
              Descrição
            </label>
            <textarea
              {...campo("descricao")}
              rows={4}
              placeholder="O que acontece, desde quando, e o que já foi tentado"
              className={`${classeInput("descricao")} resize-none`}
            />
            {erros.descricao && (
              <p id="erro-descricao" className="mt-1.5 text-xs text-atrasado">
                {erros.descricao}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="campo-cliente" className={rotulo}>
                Cliente
              </label>
              <input {...campo("cliente")} placeholder="Empresa atendida" className={classeInput("cliente")} />
              {erros.cliente && (
                <p id="erro-cliente" className="mt-1.5 text-xs text-atrasado">
                  {erros.cliente}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="campo-solicitante" className={rotulo}>
                Solicitante
              </label>
              <input
                {...campo("solicitante")}
                placeholder="Quem abriu o chamado"
                className={classeInput("solicitante")}
              />
              {erros.solicitante && (
                <p id="erro-solicitante" className="mt-1.5 text-xs text-atrasado">
                  {erros.solicitante}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="campo-responsavel" className={rotulo}>
                Responsável
              </label>
              <input
                {...campo("responsavel")}
                placeholder="Deixe vazio para atribuir depois"
                className={classeInput("responsavel")}
              />
            </div>
            <div>
              <label htmlFor="campo-categoria" className={rotulo}>
                Categoria
              </label>
              <input
                {...campo("categoria")}
                placeholder="Rede, Hardware, Acessos…"
                className={classeInput("categoria")}
              />
            </div>
          </div>

          <fieldset>
            <legend className={rotulo}>Prioridade</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRIORIDADES.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={form.prioridade === p}
                  onClick={() => setForm((f) => ({ ...f, prioridade: p }))}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta ${
                    form.prioridade === p
                      ? "border-tinta text-tinta"
                      : "border-borda text-tinta-fraca hover:border-borda-forte hover:text-tinta-media"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex items-center gap-2 border-t border-borda px-5 py-3">
          <button
            type="button"
            onClick={enviar}
            className="cursor-pointer rounded-md bg-tinta px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-tinta-media focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2"
          >
            Abrir chamado
          </button>
          <button
            type="button"
            onClick={aoCancelar}
            className="cursor-pointer rounded-md px-2 py-1.5 text-sm text-tinta-fraca transition-colors duration-150 hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Aplicação
 * ------------------------------------------------------------------ */

// Prazos de um chamado novo. No sistema real o back-end conta minutos
// úteis; aqui é só um deslocamento fixo por prioridade para o mock.
const PRAZO_MOCK = {
  Urgente: { resposta: 15, resolucao: 240 },
  Alta: { resposta: 30, resolucao: 480 },
  Normal: { resposta: 60, resolucao: 1440 },
  Baixa: { resposta: 240, resolucao: 2880 },
};

export default function App() {
  const [chamados, setChamados] = useState(CHAMADOS_MOCK);
  const [interacoes, setInteracoes] = useState(INTERACOES_MOCK);
  const [pausas, setPausas] = useState(PAUSAS_MOCK);
  const [tela, setTela] = useState({ nome: "dashboard", chamadoId: null });
  const [filtros, setFiltros] = useState({ status: "todos", prioridade: "todas", sla: "todos", busca: "" });
  const [aviso, setAviso] = useState(null);
  const [agora, setAgora] = useState(() => Date.now());
  const sequencia = useRef(2420);

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(id);
  }, [aviso]);

  const pausaAtivaDe = useMemo(
    () => (chamadoId) => pausas.find((p) => p.chamadoId === chamadoId && p.encerradaEm === null) ?? null,
    [pausas]
  );

  const transicionar = (chamado, para, motivo) => {
    const momento = new Date().toISOString();

    setChamados((prev) =>
      prev.map((c) => {
        if (c.id !== chamado.id) return c;
        const atualizado = { ...c, status: para };
        if (para === "Resolvido") atualizado.resolvidoEm = momento;
        if (para === "EmAndamento" && c.status === "Resolvido") atualizado.resolvidoEm = null;
        if (para === "EmAndamento" && !c.responsavel) atualizado.responsavel = OPERADOR;
        return atualizado;
      })
    );

    if (para === "AguardandoCliente") {
      setPausas((prev) => [
        ...prev,
        {
          id: `p${prev.length + 1}-${Date.now()}`,
          chamadoId: chamado.id,
          motivo,
          iniciadaEm: momento,
          encerradaEm: null,
        },
      ]);
    }

    if (chamado.status === "AguardandoCliente") {
      setPausas((prev) =>
        prev.map((p) => (p.chamadoId === chamado.id && p.encerradaEm === null ? { ...p, encerradaEm: momento } : p))
      );
    }

    setAviso(`${chamado.numero} agora está em "${ROTULO_STATUS[para]}".`);
  };

  const interagir = (chamadoId, mensagem, interna) => {
    const momento = new Date().toISOString();
    setInteracoes((prev) => [
      ...prev,
      {
        id: `i${prev.length + 1}-${Date.now()}`,
        chamadoId,
        autor: OPERADOR,
        tipo: interna ? "nota_interna" : "comentario",
        mensagem,
        interna,
        criadoEm: momento,
      },
    ]);

    // Comentário público da equipe marca a primeira resposta, se ainda não houver.
    if (!interna) {
      setChamados((prev) =>
        prev.map((c) => (c.id === chamadoId && !c.primeiraRespostaEm ? { ...c, primeiraRespostaEm: momento } : c))
      );
    }

    setAviso(interna ? "Nota interna registrada." : "Resposta enviada ao solicitante.");
  };

  const criarChamado = (form) => {
    const momento = Date.now();
    const prazo = PRAZO_MOCK[form.prioridade];
    const numero = `CH-${sequencia.current++}`;
    const novo = {
      id: `c${momento}`,
      numero,
      titulo: form.titulo.trim(),
      descricao: form.descricao.trim(),
      cliente: form.cliente.trim(),
      solicitante: form.solicitante.trim(),
      responsavel: form.responsavel.trim() || null,
      categoria: form.categoria.trim() || "Geral",
      prioridade: form.prioridade,
      status: "Aberto",
      criadoEm: new Date(momento).toISOString(),
      prazoRespostaEm: new Date(momento + prazo.resposta * MIN).toISOString(),
      prazoResolucaoEm: new Date(momento + prazo.resolucao * MIN).toISOString(),
      primeiraRespostaEm: null,
      resolvidoEm: null,
    };
    setChamados((prev) => [novo, ...prev]);
    setInteracoes((prev) => [
      ...prev,
      {
        id: `i${prev.length + 1}-${momento}`,
        chamadoId: novo.id,
        autor: novo.solicitante,
        tipo: "comentario",
        mensagem: novo.descricao,
        interna: false,
        criadoEm: novo.criadoEm,
      },
    ]);
    setAviso(`${numero} aberto. O prazo de resposta já está correndo.`);
    setTela({ nome: "detalhe", chamadoId: novo.id });
  };

  const chamadoAberto = chamados.find((c) => c.id === tela.chamadoId) ?? null;

  const contagens = useMemo(() => {
    const tons = chamados.map((c) => estadoSla(c, pausaAtivaDe(c.id), agora).tom);
    return {
      todos: chamados.length,
      atrasado: tons.filter((t) => t === "atrasado").length,
      critico: tons.filter((t) => t === "critico").length,
      aguardando: chamados.filter((c) => c.status === "AguardandoCliente").length,
    };
  }, [chamados, pausaAtivaDe, agora]);

  const filas = [
    {
      rotulo: "Todos os chamados",
      contagem: contagens.todos,
      ativo: filtros.sla === "todos" && filtros.status === "todos",
      aplicar: () => setFiltros((f) => ({ ...f, status: "todos", sla: "todos" })),
    },
    {
      rotulo: "Atrasados",
      contagem: contagens.atrasado,
      ativo: filtros.sla === "atrasado",
      aplicar: () => setFiltros((f) => ({ ...f, status: "todos", sla: "atrasado" })),
    },
    {
      rotulo: "Próximos do prazo",
      contagem: contagens.critico,
      ativo: filtros.sla === "critico",
      aplicar: () => setFiltros((f) => ({ ...f, status: "todos", sla: "critico" })),
    },
    {
      rotulo: "Aguardando cliente",
      contagem: contagens.aguardando,
      ativo: filtros.status === "AguardandoCliente",
      aplicar: () => setFiltros((f) => ({ ...f, status: "AguardandoCliente", sla: "todos" })),
    },
  ];

  return (
    <div className="flex min-h-screen bg-fundo font-sans text-tinta antialiased">
      {/* Barra lateral */}
      <aside className="hidden w-56 shrink-0 border-r border-borda bg-superficie lg:block">
        <div className="px-4 py-4">
          <div className="text-sm font-semibold tracking-tight">Central de Suporte</div>
          <div className="mt-0.5 text-xs text-tinta-fraca">Chamados e SLA</div>
        </div>
        <nav className="px-2 pb-4" aria-label="Filas de chamados">
          <div className="px-2 pb-1 pt-3 text-xs uppercase tracking-wide text-tinta-fraca">Filas</div>
          {filas.map((fila) => {
            const selecionada = tela.nome === "dashboard" && fila.ativo;
            return (
              <button
                key={fila.rotulo}
                type="button"
                aria-current={selecionada ? "true" : undefined}
                onClick={() => {
                  fila.aplicar();
                  setTela({ nome: "dashboard", chamadoId: null });
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta ${
                  selecionada ? "bg-fundo font-medium text-tinta" : "text-tinta-media hover:bg-fundo hover:text-tinta"
                }`}
              >
                <span className="truncate">{fila.rotulo}</span>
                <span
                  className={`ml-auto shrink-0 tabular-nums text-xs ${
                    fila.rotulo === "Atrasados" && fila.contagem > 0 ? "text-atrasado" : "text-tinta-fraca"
                  }`}
                >
                  {fila.contagem}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Barra superior */}
        <header className="sticky top-0 z-10 border-b border-borda bg-superficie">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-fraca"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="busca" className="sr-only">
                Buscar chamados
              </label>
              <input
                id="busca"
                type="search"
                value={filtros.busca}
                onChange={(e) => {
                  setFiltros((f) => ({ ...f, busca: e.target.value }));
                  setTela({ nome: "dashboard", chamadoId: null });
                }}
                placeholder="Buscar por número, título, cliente…"
                className="w-full rounded-md border border-borda bg-superficie py-1.5 pl-8 pr-3 text-sm text-tinta placeholder-tinta-fraca transition-colors duration-150 hover:border-borda-forte focus:border-borda-forte focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
              />
            </div>

            <button
              type="button"
              onClick={() => setTela({ nome: "novo", chamadoId: null })}
              className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-tinta px-3 py-1.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-tinta-media focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span className="hidden sm:inline">Novo chamado</span>
              <span className="sm:hidden">Novo</span>
            </button>
          </div>
        </header>

        {/* Confirmação de ação */}
        {aviso && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mt-4 flex w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8"
          >
            <div className="flex w-full items-center gap-2 rounded-md border border-borda bg-superficie px-3 py-2 text-sm text-tinta-media">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-tinta-fraca" strokeWidth={1.75} aria-hidden="true" />
              {aviso}
              <button
                type="button"
                onClick={() => setAviso(null)}
                aria-label="Dispensar aviso"
                className="ml-auto cursor-pointer rounded p-0.5 text-tinta-fraca transition-colors duration-150 hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-tinta"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {tela.nome === "dashboard" && (
            <Dashboard
              chamados={chamados}
              pausaAtivaDe={pausaAtivaDe}
              agora={agora}
              filtros={filtros}
              setFiltros={setFiltros}
              aoAbrir={(id) => setTela({ nome: "detalhe", chamadoId: id })}
            />
          )}

          {tela.nome === "detalhe" && chamadoAberto && (
            <Detalhe
              key={chamadoAberto.id}
              chamado={chamadoAberto}
              interacoes={interacoes.filter((i) => i.chamadoId === chamadoAberto.id)}
              pausas={pausas.filter((p) => p.chamadoId === chamadoAberto.id)}
              pausaAtiva={pausaAtivaDe(chamadoAberto.id)}
              agora={agora}
              aoVoltar={() => setTela({ nome: "dashboard", chamadoId: null })}
              aoTransicionar={transicionar}
              aoInteragir={interagir}
            />
          )}

          {tela.nome === "novo" && (
            <NovoChamado aoCriar={criarChamado} aoCancelar={() => setTela({ nome: "dashboard", chamadoId: null })} />
          )}
        </main>
      </div>
    </div>
  );
}
