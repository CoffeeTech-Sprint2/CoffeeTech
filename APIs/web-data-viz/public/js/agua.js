/* ==========================================================
   Coffee Tech — regras de água disponível no solo
   Usado pela dashboard_geral.html e pela dashboard.html
   (as duas telas usam as MESMAS regras, sem copiar código).
   ========================================================== */

// Parâmetros do solo, na mesma escala da leitura do sensor (%).
// PMP = ponto de murcha permanente | CC = capacidade de campo.
// Ajuste com a análise de solo da fazenda.
var SOLO = {
  PMP: 21,
  CC: 36,
  PROFUNDIDADE_RAIZ_MM: 600, // camada de solo explorada pelas raízes
  EFICIENCIA_IRRIGACAO: 0.85, // gotejamento costuma ficar entre 0,85 e 0,95
};

var FASES_CAFE = [
  {
    nome: "Crescimento vegetativo",
    irrigar: 50,
    explicacao: "A planta está formando ramos e folhas novas, então precisa de água constante.",
  },
  {
    nome: "Dormência",
    irrigar: 50,
    explicacao: "O limite é baixo de propósito: um período mais seco ajuda a uniformizar a florada.",
  },
  {
    nome: "Florada",
    irrigar: 70,
    explicacao: "Fase sensível: a falta de água pode fazer as flores caírem.",
  },
  {
    nome: "Granação",
    irrigar: 50,
    explicacao: "Os grãos estão enchendo; a falta de água reduz o tamanho e o peso.",
  },
  {
    nome: "Maturação",
    irrigar: 50,
    explicacao: "Dá para reduzir a água; o excesso pode atrasar a maturação.",
  },
  {
    nome: "Colheita",
    irrigar: 50,
    explicacao: "Um solo mais seco facilita a colheita e a secagem dos grãos.",
  },
];

var MARGEM_ATENCAO = 10; // até 10 p.p. acima do limite de irrigação = "atenção"
var LIMITE_UMIDO = 90; // acima disso o solo está muito úmido (encharcado = acima de 100%)

var ROTULOS_STATUS = { Crítico: "Alerta", Encharcado: "Encharcado", Atenção: "Atenção", Normal: "OK" };
var CLASSES_STATUS = { Crítico: "critico", Encharcado: "encharcado", Atenção: "atencao", Normal: "normal" };

var CORES = {
  vermelho: "#c9605a",
  amarelo: "#d4a64f",
  verde: "#8aab6c",
  azul: "#6a9ac4",
  linha: "#3b2418",
  limiteAtencao: "#d4a64f",
  limiteIrrigacao: "#d96b6b",
  faixaVermelho: "rgba(201, 96, 90, 0.30)",
  faixaAmarelo: "rgba(212, 166, 79, 0.38)",
  faixaVerde: "rgba(138, 171, 108, 0.35)",
};

// Procura a fase pelo nome, sem ligar para maiúsculas/minúsculas.
function buscarFase(nome) {
  var alvo = String(nome || "").trim().toLowerCase();
  var achada = null;

  for (var i = 0; i < FASES_CAFE.length; i++) {
    if (FASES_CAFE[i].nome.toLowerCase() == alvo) achada = FASES_CAFE[i];
  }

  if (!achada) {
    console.warn("Fase não encontrada:", nome, "— usando limite padrão de 50%.");
    achada = { nome: nome || "Fase não informada", irrigar: 50 };
  }

  return {
    nome: achada.nome,
    irrigar: achada.irrigar,
    atencao: achada.irrigar + MARGEM_ATENCAO,
  };
}

// Converte a leitura do sensor em % de água disponível (0% = ponto de murcha, 100% = capacidade de campo).
function aguaDisponivel(leitura) {
  var agua = ((Number(leitura) - SOLO.PMP) / (SOLO.CC - SOLO.PMP)) * 100;
  agua = Math.max(0, Math.min(100, agua));
  return Math.round(agua * 10) / 10;
}

// Quantos mm de água repõem o solo até a capacidade de campo.
function laminaSugerida(leitura) {
  var falta = (SOLO.CC - Number(leitura)) / 100;
  return Math.max(0, Math.round((falta * SOLO.PROFUNDIDADE_RAIZ_MM) / SOLO.EFICIENCIA_IRRIGACAO));
}

function formatarNumero(n) {
  return Number(n).toFixed(1).replace(".", ",");
}

function formatarPct(n) {
  return formatarNumero(n) + "%";
}

// Decide a situação do sensor e o que o produtor deve fazer.
function avaliarAgua(leitura, nomeFase) {
  var fase = buscarFase(nomeFase);
  var agua = aguaDisponivel(leitura);

  var r = {
    leitura: Number(leitura),
    agua: agua,
    fase: fase,
    precisaAgua: false,
    leituraCritica: false,
  };

  if (r.leitura <= SOLO.PMP) {
    r.status = "Crítico";
    r.acao = "Verificar sensor";
    r.precisaAgua = true;
    r.leituraCritica = true;
    r.titulo = "Leitura abaixo do ponto de murcha";
    r.descricao =
      "Confira o sensor (pode estar desconectado ou com erro) ou avalie estresse hídrico severo na planta.";
  } else if (r.leitura > SOLO.CC) {
    // Acima da capacidade de campo = mais de 100% de água disponível
    r.status = "Encharcado";
    r.acao = "Não irrigar";
    r.titulo = "Solo encharcado";
    r.descricao =
      "Água acima de 100% da capacidade do solo (leitura de " +
      formatarPct(r.leitura) +
      "). Não irrigue e verifique a drenagem desta área.";
  } else if (agua < fase.irrigar) {
    r.status = "Crítico";
    r.acao = "Irrigar agora";
    r.precisaAgua = true;
    r.titulo = "Avalie irrigar";
    r.descricao =
      formatarNumero(fase.irrigar - agua) +
      " p.p. abaixo do limite de " +
      fase.irrigar +
      "% de água disponível desta fase.";
  } else if (agua < fase.atencao) {
    r.status = "Atenção";
    r.acao = "Irrigar em breve";
    r.titulo = "Acompanhe";
    r.descricao =
      "Perto do limite de irrigação (" + fase.irrigar + "%). Programe a irrigação para as próximas horas.";
  } else if (agua > LIMITE_UMIDO) {
    r.status = "Atenção";
    r.acao = "Evitar irrigar";
    r.titulo = "Solo bem úmido";
    r.descricao = "Água disponível acima de " + LIMITE_UMIDO + "%. Não é preciso irrigar agora.";
  } else {
    r.status = "Normal";
    r.acao = "Não precisa irrigar";
    r.titulo = "Água adequada";
    r.descricao = "Dentro da faixa ideal para a fase " + fase.nome + ".";
  }

  r.rotulo = ROTULOS_STATUS[r.status];
  r.classe = CLASSES_STATUS[r.status];
  return r;
}

// Frase curta para os KPIs de mínima, média e máxima.
function descreverNivel(agua, fase) {
  if (agua < fase.irrigar) return { texto: "abaixo do limite de irrigação", classe: "critico" };
  if (agua < fase.atencao) return { texto: "perto do limite de irrigação", classe: "atencao" };
  if (agua > LIMITE_UMIDO) return { texto: "solo muito úmido", classe: "atencao" };
  return { texto: "água disponível confortável", classe: "normal" };
}

// A barra grande vai até 110% para mostrar o "acima de 100%" (encharcado) em azul.
var ESCALA_BARRA = 110;

// Converte um valor de água (%) na posição dentro de uma barra que vai de 0 até "maximo".
function posicaoNaBarra(valor, maximo) {
  return (Math.max(0, Math.min(maximo, valor)) / maximo) * 100;
}

// Fundo colorido da barra: vermelho (irrigar) → amarelo → verde → amarelo → azul (encharcado).
// Sem "maximo" (tabela da dashboard geral), a barra vai até 100% e não tem azul.
function gradienteBarra(fase, maximo) {
  maximo = maximo || 100;

  function p(v) {
    return posicaoNaBarra(v, maximo) + "%";
  }

  var g =
    "linear-gradient(to right, " +
    CORES.vermelho + " 0% " + p(fase.irrigar) + ", " +
    CORES.amarelo + " " + p(fase.irrigar) + " " + p(fase.atencao) + ", " +
    CORES.verde + " " + p(fase.atencao) + " " + p(LIMITE_UMIDO) + ", " +
    CORES.amarelo + " " + p(LIMITE_UMIDO) + " " + p(100);

  if (maximo > 100) {
    g += ", " + CORES.azul + " " + p(100) + " 100%";
  }

  return g + ")";
}

// Evita que um texto vindo do banco quebre o HTML.
function esc(texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// "17:05:00" → "17h05"
function formatarHora(hora) {
  if (!hora) return "--h--";
  var m = String(hora).match(/(\d{1,2}):(\d{2})/);
  return m ? m[1].padStart(2, "0") + "h" + m[2] : String(hora);
}

// Atualiza o "Ao vivo · atualizado às ..." do topo.
function marcarAoVivo(ok) {
  var status = document.getElementById("statusAoVivo");
  var ponto = document.querySelector(".ponto-vivo");
  var data = document.getElementById("dataAtual");
  var agora = new Date();

  if (ponto) ponto.classList.toggle("offline", !ok);

  if (status) {
    status.textContent = ok
      ? "Ao vivo · atualizado às " + agora.toLocaleTimeString("pt-BR")
      : "Sem conexão · tentando de novo";
  }

  if (data && ok) {
    data.textContent =
      agora.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) +
      ", " +
      agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
}

// Pinta o fundo do gráfico com as faixas da fase (irrigar, atenção, ideal, muito úmido).
var pluginFaixasAgua = {
  id: "faixasAgua",
  beforeDatasetsDraw: function (chart, args, opcoes) {
    var fase = opcoes && opcoes.fase;
    if (!fase) return;

    var area = chart.chartArea;
    var y = chart.scales.y;
    var ctx = chart.ctx;

    var faixas = [
      { de: 0, ate: fase.irrigar, cor: CORES.faixaVermelho },
      { de: fase.irrigar, ate: fase.atencao, cor: CORES.faixaAmarelo },
      { de: fase.atencao, ate: LIMITE_UMIDO, cor: CORES.faixaVerde },
      { de: LIMITE_UMIDO, ate: 100, cor: CORES.faixaAmarelo },
    ];

    ctx.save();
    for (var i = 0; i < faixas.length; i++) {
      var topo = y.getPixelForValue(faixas[i].ate);
      var base = y.getPixelForValue(faixas[i].de);
      ctx.fillStyle = faixas[i].cor;
      ctx.fillRect(area.left, topo, area.right - area.left, base - topo);
    }
    ctx.restore();
  },
};

// Gráfico de linha de água disponível com o fundo pintado pelas faixas da fase.
function criarGraficoAgua(canvas) {
  Chart.defaults.font.family = '"Outfit", Arial, sans-serif';
  Chart.defaults.font.size = 12;
  Chart.defaults.color = "#6b5d52";

  return new Chart(canvas, {
    type: "line",
    plugins: [pluginFaixasAgua],
    data: {
      labels: [],
      datasets: [
        {
          label: "Água disponível",
          data: [],
          borderColor: CORES.linha,
          backgroundColor: CORES.linha,
          borderWidth: 2,
          tension: 0.4,
          pointRadius: function (c) {
            return c.dataIndex === c.dataset.data.length - 1 ? 4 : 0;
          },
          pointHoverRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        faixasAgua: { fase: null },
        legend: { display: false }, // a legenda fica no HTML
        tooltip: {
          callbacks: {
            label: function (c) {
              return " " + c.dataset.label + ": " + formatarPct(c.parsed.y);
            },
          },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 20,
            callback: function (v) {
              return v + "%";
            },
          },
          grid: { color: "rgba(59, 36, 24, 0.08)" },
          border: { display: false },
        },
        x: {
          grid: { display: false },
          border: { color: "rgba(59, 36, 24, 0.25)" },
          ticks: { maxTicksLimit: 7, maxRotation: 0 },
        },
      },
    },
  });
}

// Recebe as leituras do sensor, converte para água disponível e redesenha.
function atualizarGraficoAgua(grafico, rotulos, leituras, fase) {
  grafico.options.plugins.faixasAgua.fase = fase;
  grafico.data.labels = rotulos;
  grafico.data.datasets[0].data = leituras.map(aguaDisponivel);
  grafico.update("none");
}

/* ==========================================================
   MODAL "ENTENDA OS LIMITES"
   Monta o conteúdo a partir de SOLO e FASES_CAFE, então
   ao mudar os valores lá em cima o modal muda sozinho.
   ========================================================== */

function montarModalLimites() {
  var modal = document.createElement("div");
  modal.className = "modalLimites";
  modal.id = "modalLimites";
  modal.hidden = true;

  var linhas = "";
  for (var i = 0; i < FASES_CAFE.length; i++) {
    var f = buscarFase(FASES_CAFE[i].nome);
    linhas +=
      '<tr data-fase="' + esc(f.nome) + '">' +
      "<td><strong>" + esc(f.nome) + "</strong></td>" +
      '<td class="num">abaixo de ' + f.irrigar + "%</td>" +
      '<td class="num">' + f.irrigar + "% a " + formatarNumero(f.atencao - 0.1) + "%" +
      '<span class="ouAtencao">ou</span>' + (LIMITE_UMIDO + 1) + "% a 100%</td>" +
      '<td class="num">' + f.atencao + "% a " + LIMITE_UMIDO + "%</td>" +
      '<td class="num colEncharcado">acima de 100%</td>' +
      '<td class="explicacao">' + esc(FASES_CAFE[i].explicacao || "") + "</td>" +
      "</tr>";
  }

  modal.innerHTML =
    '<div class="modalFundo" data-fechar></div>' +
    '<div class="modalCaixa" role="dialog" aria-modal="true" aria-labelledby="modalLimitesTitulo">' +
    '<div class="modalTopo">' +
    "<div>" +
    '<p class="modalRotulo">Como a Coffee Tech te ajuda a tomar decisões</p>' +
    '<h2 id="modalLimitesTitulo">Limites e parâmetros</h2>' +
    "</div>" +
    '<button type="button" class="modalFechar" data-fechar aria-label="Fechar">✕</button>' +
    "</div>" +

    '<div class="modalCorpo">' +

    "<h3>1. Limites de cada fase do café</h3>" +
    '<div class="modalTabelaScroll"><table class="modalTabela">' +
    "<thead><tr><th>Fase</th><th>Irrigar</th><th>Atenção</th><th>Faixa ideal</th><th>Encharcado</th><th>Por quê</th></tr></thead>" +
    "<tbody>" + linhas + "</tbody>" +
    "</table></div>" +

    "<h3>2. O que cada situação significa</h3>" +
    '<ul class="modalSituacoes">' +
    '<li><span class="badge critico">Alerta</span><span>Água abaixo do limite de irrigação da fase (irrigar agora) ou leitura abaixo do ponto de murcha (conferir o sensor).</span></li>' +
    '<li><span class="badge atencao">Atenção</span><span>Até ' + MARGEM_ATENCAO +
    " pontos acima do limite de irrigação (irrigar em breve) ou solo muito úmido (acima de " + LIMITE_UMIDO + "%).</span></li>" +
    '<li><span class="badge normal">OK</span><span>Dentro da faixa ideal da fase. Não precisa irrigar.</span></li>' +
    '<li><span class="badge encharcado">Encharcado</span><span>Água acima de 100%: o solo tem mais água do que consegue segurar. Não irrigar e verificar a drenagem.</span></li>' +
    "</ul>" +

    "<h3>3. Fonte</h3>" +
    '<p class="modalFonte">' +
    "NETAFIM. <strong>Coffee</strong>: irrigation and fertigation guidelines 2026. " +
    "[<em>S. l.</em>]: Netafim, 2026. Disponível em: " +
    '<a href="https://www.netafim.com/contentassets/3e0d74b4fcf341078d40e76333fb68f3/coffee_protocol.pdf?v=4991da" target="_blank" rel="noopener noreferrer">' +
    "https://www.netafim.com/contentassets/3e0d74b4fcf341078d40e76333fb68f3/coffee_protocol.pdf?v=4991da</a>. " +
    "Acesso em: 10 dez. 2026." +
    "</p>" +

    "</div>" +
    '<div class="modalRodape"><button type="button" class="modalOk" data-fechar>Entendi</button></div>' +
    "</div>";

  document.body.appendChild(modal);

  modal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-fechar")) fecharModalLimites();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key == "Escape" && !modal.hidden) fecharModalLimites();
  });

  return modal;
}

var ultimoFocoModal = null;

// faseDestaque (opcional): destaca a linha da fase do sensor aberto.
function abrirModalLimites(faseDestaque) {
  var modal = document.getElementById("modalLimites") || montarModalLimites();

  var alvo = faseDestaque ? buscarFase(faseDestaque).nome : "";
  var linhas = modal.querySelectorAll("tbody tr");
  for (var i = 0; i < linhas.length; i++) {
    linhas[i].classList.toggle("faseAtual", linhas[i].getAttribute("data-fase") == alvo);
  }

  ultimoFocoModal = document.activeElement;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modal.querySelector(".modalFechar").focus();
}

function fecharModalLimites() {
  var modal = document.getElementById("modalLimites");
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  if (ultimoFocoModal) ultimoFocoModal.focus();
}