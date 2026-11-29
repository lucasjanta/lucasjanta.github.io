// jantagames — idioma (EN/PT) e cartão "Now cooking" (data/now-cooking.json, gerado do Notion)
(() => {
  const PT = {
    tabGames: "Jogos", tabAbout: "Sobre", tabPrivacy: "Privacidade",
    aboutTitle: "Sobre o chef",
    aboutText: "Oi, eu sou o Lucas, desenvolvedor de jogos indie. Adoro experimentar: jams, gêneros novos, engines novas. Mais de 3 anos entregando jogos para clientes em mais de 15 países.",
    cookingTitle: "No fogão", hireTitle: "Disponível para projetos", hireText: "Precisa de um game dev?",
    hireBtn: "Me contrate no Fiverr", menuTitle: "No cardápio", chefsPick: "Escolha do chef",
    dtoText: "Um platformer de arremessar cartas em que cada chefe esconde um número secreto. Descubra e derrube todos. Feito em Unity em 7 dias para a Official 2026 Unity Game Jam.",
    playBtn: "Jogar no navegador", dishesTitle: "Todos os pratos",
    abRole: "Plataforma · solo", abText: "Pise nos aliens, gire no ar, acerte a aterrissagem. 2º lugar (voto popular) na Micro Jam 050.",
    dhRole: "Ação · programação", dhText: "Um assalto em que cada ação rola um dado. Controle do jogador e interações.",
    hbRole: "Jam · solo", hbText: "Jogo de jam aconchegante de poções: colete, prepare, cure. Código e pixel art solo.",
    poRole: "B1T Jam 3 · programação", poText: "Arraste e solte petiscos para acalmar uma criatura mal-humorada num forte de travesseiros.",
    ocRole: "Sistema", ocText: "Sistema de customização de personagem com roupas em pixel art desenhadas à mão.",
    bmRole: "Ferramenta grátis · Godot", bmText: "Personagem de plataforma 2D com uma máquina de estados limpa e fácil de estender.",
    footerPrivacy: "Políticas de privacidade",
  };
  const EN = {};
  const nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach(n => { EN[n.dataset.i18n] = n.textContent; });
  let lang = "en";
  let projects = null;

  function renderStove() {
    if (!projects) return;
    const ul = document.getElementById("stove");
    ul.innerHTML = "";
    for (const p of projects) {
      const li = document.createElement("li");
      li.className = "k-" + (p.kind || "tri");
      const pct = Math.round((p.progress || 0) * 100);
      li.innerHTML = '<i class="sym"></i><b></b><span></span><em class="bar" role="img"><i></i></em>';
      li.querySelector("b").textContent = p.name;
      li.querySelector("span").textContent = (p.stage && (p.stage[lang] || p.stage.en)) || "";
      li.querySelector(".bar i").style.width = pct + "%";
      li.querySelector(".bar").setAttribute("aria-label", pct + "%");
      ul.appendChild(li);
    }
  }

  function setLang(l) {
    lang = l === "pt" ? "pt" : "en";
    const dict = lang === "pt" ? PT : EN;
    nodes.forEach(n => { const v = dict[n.dataset.i18n]; if (v) n.textContent = v; });
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    try { localStorage.setItem("lang", lang); } catch (e) {}
    renderStove();
  }

  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  setLang(saved || ((navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en"));

  fetch("data/now-cooking.json", { cache: "no-cache" })
    .then(r => r.ok ? r.json() : null)
    .then(d => { if (d && d.projects && d.projects.length) { projects = d.projects; renderStove(); } })
    .catch(() => {});
})();
