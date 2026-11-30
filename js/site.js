/* Sorelle · comportamento do site
   Normalmente você não precisa mexer aqui.
   O conteúdo fica nos arquivos da pasta dados/ (editáveis pelo painel Pages CMS). */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const ARQUIVOS = ["geral", "trabalhos", "sobre", "depoimentos", "perguntas"];

  Promise.all(ARQUIVOS.map((nome) =>
    fetch("dados/" + nome + ".json", { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch((erro) => { console.error("[Sorelle] Não consegui ler dados/" + nome + ".json", erro); return {}; })
  )).then((partes) => {
    const D = Object.assign({}, ...partes);
    if (location.protocol === "file:") {
      D.aviso = { ativo: true, texto: "Para ver o site no computador, abra pelo servidor local (veja o LEIA-ME)." };
    }
    iniciar(D);
  });

  // Caminho de imagem salvo pelo painel ("/assets/fotos/x.jpg") → relativo ao site
  const caminho = (c) => String(c || "").trim().replace(/^\/+/, "");
  const listaFotos = (f) => (Array.isArray(f) ? f : f ? [f] : []).map(caminho).filter(Boolean);

  function iniciar(D) {

  // Cores dos quadros provisórios (enquanto a peça não tem foto)
  const CORES = [
    ["var(--areia)", 1.5], ["var(--oliva)", 2.2], ["var(--terracota)", 2.4],
    ["var(--marrom)", 2.4], ["var(--ouro)", 1.6],
  ];

  /* ---------- WhatsApp ---------- */
  const numero = String(D.whatsapp || "").replace(/\D/g, "");
  if (!numero) {
    console.warn("[Sorelle] Configure o número do WhatsApp (painel → Contato e avisos).");
  }

  function linkWhats(texto) {
    const base = numero ? "https://wa.me/" + numero : "https://wa.me/";
    return base + "?text=" + encodeURIComponent(texto);
  }
  const M = Object.assign({
    padrao: "Olá, Sorelle! 🌼 Vim pelo site e gostaria de fazer um pedido.\n\n",
    peca: "Olá, Sorelle! 🌼 Vim pelo site e me interessei pela peça “{peca}”.\n\n",
    personalizado: "Olá, Sorelle! 🌼 Vim pelo site e tenho uma ideia de peça personalizada.\n\n",
  }, D.mensagens || {});
  const msgPadrao = () => M.padrao;
  const msgPeca = (titulo) => String(M.peca).split("{peca}").join(titulo);

  function ligarBotoes(raiz = document) {
    $$(".js-whats", raiz).forEach((a) => {
      const texto = a.dataset.tipo === "personalizado" ? M.personalizado : msgPadrao();
      a.href = linkWhats(texto);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Aviso ---------- */
  if (D.aviso && D.aviso.ativo && D.aviso.texto) {
    const av = $("#aviso");
    av.textContent = D.aviso.texto;
    av.hidden = false;
  }

  /* ---------- Imagem da peça ---------- */
  function criarPeca(trabalho, indice, fotoIdx = 0) {
    const div = document.createElement("div");
    div.className = "peca";
    const foto = (trabalho.fotos || [])[fotoIdx];
    if (foto) {
      const img = document.createElement("img");
      img.src = foto;
      img.alt = trabalho.titulo + (trabalho.descricao ? " — " + trabalho.descricao : "");
      img.loading = "lazy";
      img.decoding = "async";
      div.appendChild(img);
    } else {
      const [cor, brilho] = CORES[indice % CORES.length];
      div.classList.add("peca--vazia");
      div.style.setProperty("--cor", cor);
      div.style.setProperty("--brilho", brilho);
      div.setAttribute("role", "img");
      div.setAttribute("aria-label", trabalho.titulo);
    }
    return div;
  }

  const trabalhos = (D.trabalhos || [])
    .filter((t) => t && t.titulo)
    .map((t) => Object.assign({}, t, { fotos: listaFotos(t.fotos) }));

  /* ---------- Sobre ---------- */
  {
    const titulo = D.titulo, texto = D.texto, foto = caminho(D.foto);
    if (titulo) $("#sobre-titulo").textContent = titulo;
    if (texto) {
      const caixa = $("#sobre-paragrafos");
      caixa.replaceChildren(...String(texto).split(/\n\s*\n/).map((par) => {
        const p = document.createElement("p");
        p.textContent = par.trim();
        return p;
      }).filter((p) => p.textContent));
    }
    if (foto) {
      const img = document.createElement("img");
      img.src = foto;
      img.alt = titulo || "Quem faz as peças da Sorelle";
      img.loading = "lazy";
      $(".sobre__imagem").replaceChildren(img);
    }
  }

  /* ---------- Mosaico do topo ---------- */
  const mosaico = $("#mosaico");
  let destaques = trabalhos.filter((t) => t.destaque);
  if (destaques.length < 3) destaques = destaques.concat(trabalhos.filter((t) => !t.destaque)).slice(0, 3);
  destaques.slice(0, 3).forEach((t) => {
    const i = trabalhos.indexOf(t);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card__botao";
    b.setAttribute("aria-label", "Ver " + t.titulo);
    b.appendChild(criarPeca(t, i));
    b.addEventListener("click", () => abrir(i));
    mosaico.appendChild(b);
  });

  /* ---------- Galeria + filtros ---------- */
  const galeria = $("#galeria");
  trabalhos.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = "card surge";
    li.dataset.categoria = t.categoria || "";

    const b = document.createElement("button");
    b.type = "button";
    b.className = "card__botao";
    b.setAttribute("aria-label", "Ver detalhes: " + t.titulo);
    b.appendChild(criarPeca(t, i));
    b.addEventListener("click", () => abrir(i));

    const info = document.createElement("div");
    info.className = "card__info";
    info.innerHTML =
      '<div><p class="card__cat"></p><h3 class="card__titulo"></h3></div>' +
      '<a class="card__pedir" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#ico-whats"/></svg>Quero uma assim</a>';
    $(".card__cat", info).textContent = t.categoria || "";
    $(".card__titulo", info).textContent = t.titulo;
    const pedir = $(".card__pedir", info);
    pedir.href = linkWhats(msgPeca(t.titulo));
    pedir.setAttribute("aria-label", "Pedir pelo WhatsApp: " + t.titulo);

    li.append(b, info);
    galeria.appendChild(li);
  });

  const categorias = [...new Set(trabalhos.map((t) => t.categoria).filter(Boolean))];
  const filtros = $("#filtros");
  if (categorias.length > 1) {
    ["Todos", ...categorias].forEach((cat, i) => {
      const f = document.createElement("button");
      f.type = "button";
      f.className = "filtro";
      f.setAttribute("role", "tab");
      f.setAttribute("aria-selected", i === 0 ? "true" : "false");
      f.textContent = cat;
      f.addEventListener("click", () => {
        $$(".filtro", filtros).forEach((x) => x.setAttribute("aria-selected", x === f ? "true" : "false"));
        $$(".card", galeria).forEach((c) => {
          c.hidden = !(i === 0 || c.dataset.categoria === cat);
        });
      });
      filtros.appendChild(f);
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox");
  let atual = 0, fotoAtual = 0;

  function mostrarFoto() {
    const t = trabalhos[atual];
    const n = Math.max(1, (t.fotos || []).length);
    const caixa = $("#lb-foto");
    caixa.replaceChildren(criarPeca(t, atual, fotoAtual));
    const img = $("img", caixa);
    if (img) img.loading = "eager";
    $("#lb-ant").hidden = $("#lb-prox").hidden = n < 2;
    $("#lb-pontos").innerHTML = n < 2 ? "" : Array.from({ length: n }, (_, k) => '<span class="' + (k === fotoAtual ? "ativo" : "") + '"></span>').join("");
  }

  function abrir(i) {
    atual = i; fotoAtual = 0;
    const t = trabalhos[i];
    $("#lb-cat").textContent = t.categoria || "";
    $("#lb-titulo").textContent = t.titulo;
    $("#lb-desc").textContent = t.descricao || "";
    $("#lb-botao").href = linkWhats(msgPeca(t.titulo));
    mostrarFoto();
    if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
  }
  function mudarFoto(d) {
    const n = (trabalhos[atual].fotos || []).length;
    if (n < 2) return;
    fotoAtual = (fotoAtual + d + n) % n;
    mostrarFoto();
  }
  $("#lb-ant").addEventListener("click", () => mudarFoto(-1));
  $("#lb-prox").addEventListener("click", () => mudarFoto(1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.closest("[data-fechar]")) lb.close();
  });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mudarFoto(-1);
    if (e.key === "ArrowRight") mudarFoto(1);
  });
  // deslizar o dedo para trocar de foto no celular
  let toqueX = null;
  lb.addEventListener("touchstart", (e) => (toqueX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 40) mudarFoto(dx < 0 ? 1 : -1);
    toqueX = null;
  });

  /* ---------- Depoimentos ---------- */
  const deps = (D.depoimentos || []).filter((d) => d && d.texto);
  if (deps.length) {
    $("#depoimentos").hidden = false;
    const ul = $("#lista-depoimentos");
    deps.forEach((d) => {
      const li = document.createElement("li");
      li.className = "surge";
      li.innerHTML = '<figure class="depoimento"><blockquote></blockquote><figcaption><strong></strong><span></span></figcaption></figure>';
      $("blockquote", li).textContent = d.texto;
      $("strong", li).textContent = d.nome || "";
      $("span", li).textContent = d.peca || "";
      ul.appendChild(li);
    });
  } else {
    $$(".js-tem-depoimentos").forEach((el) => el.remove());
  }

  /* ---------- Perguntas ---------- */
  const lp = $("#lista-perguntas");
  (D.perguntas || []).forEach((p, i) => {
    const det = document.createElement("details");
    if (i === 0) det.open = true;
    det.innerHTML = "<summary></summary><p></p>";
    $("summary", det).textContent = p.pergunta;
    $("p", det).textContent = p.resposta;
    lp.appendChild(det);
  });
  if (!lp.children.length) $("#duvidas").hidden = true;

  /* ---------- Rodapé ---------- */
  if (D.instagram) {
    const li = $("#link-instagram");
    const user = String(D.instagram).replace(/^@/, "");
    $("a", li).href = "https://instagram.com/" + encodeURIComponent(user);
    $("span", li).textContent = "@" + user;
    li.hidden = false;
  }
  if (D.cidade) {
    const li = $("#cidade");
    $("span", li).textContent = D.cidade;
    li.hidden = false;
  }
  $("#ano").textContent = new Date().getFullYear();

  ligarBotoes();

  /* ---------- Cabeçalho e botão flutuante ---------- */
  const topo = $("#topo");
  const flutuante = $(".flutuante");
  const acoesHero = $(".hero__acoes");
  const final = $(".final");
  let heroVisivel = true, finalVisivel = false;
  const atualizarFlutuante = () => flutuante.classList.toggle("visivel", !heroVisivel && !finalVisivel);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; atualizarFlutuante(); }).observe(acoesHero);
    new IntersectionObserver(([e]) => { finalVisivel = e.isIntersecting; atualizarFlutuante(); }, { threshold: 0.3 }).observe(final);

    const obs = new IntersectionObserver((itens) => {
      itens.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); obs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".surge").forEach((el) => obs.observe(el));
  } else {
    flutuante.classList.add("visivel");
    $$(".surge").forEach((el) => el.classList.add("visto"));
  }
  const aoRolar = () => topo.classList.toggle("rolou", window.scrollY > 8);
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();
  }
})();
