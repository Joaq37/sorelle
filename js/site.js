/* Sorelle · comportamento do site
   Normalmente você não precisa mexer aqui.
   O conteúdo fica nos arquivos da pasta dados/ (editáveis pelo painel Pages CMS). */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Versão nova publicada? ----------
     O GitHub Pages deixa o navegador guardar a página por até 10 minutos.
     Se já existe uma publicação mais nova, recarrega uma vez para mostrá-la. */
  (function verificarVersao() {
    const script = document.currentScript;
    const minha = script && (script.src.match(/[?&]v=([^&]+)/) || [])[1];
    if (!minha) return; // teste local: sem versão
    fetch("versao.txt?nc=" + Date.now(), { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : ""))
      .then((publicada) => {
        publicada = publicada.trim();
        if (!publicada || publicada === minha) return;
        const chave = "sorelle-recarregou-" + publicada;
        try {
          if (sessionStorage.getItem(chave)) return; // já tentou: não fica recarregando
          sessionStorage.setItem(chave, "1");
        } catch (e) { return; }
        location.reload();
      })
      .catch(() => {});
  })();

  const ARQUIVOS = ["geral", "trabalhos", "encomendas", "sobre", "depoimentos", "perguntas"];

  Promise.all(ARQUIVOS.map((nome) =>
    fetch("dados/" + nome + ".json", { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch((erro) => { console.error("[Sorelle] Não consegui ler dados/" + nome + ".json", erro); return {}; })
  )).then((partes) => {
    const D = {};
    ARQUIVOS.forEach((nome, i) => (D[nome] = partes[i] || {}));
    if (location.protocol === "file:") {
      D.geral.aviso = { ativo: true, texto: "Para ver o site no computador, abra pelo servidor local (veja o README)." };
    }
    iniciar(D);
  });

  /* ---------- Utilitários ---------- */

  // Caminho salvo pelo painel ("/assets/fotos/x.jpg") → relativo ao site (funciona em /sorelle/)
  const caminho = (c) => String(c || "").trim().replace(/^\/+/, "");
  const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []);

  function slugify(txt) {
    return String(txt || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "peca";
  }

  // Aceita "2026-12-25", "2026-12-25T10:00" ou "25/12/2026" → "2026-12-25"
  function dataISO(v) {
    const s = String(v || "").trim();
    let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + "-" + m[2] + "-" + m[3];
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
    return "";
  }
  function hojeISO() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function paragrafos(caixa, texto) {
    caixa.replaceChildren(...String(texto).split(/\n\s*\n/).map((par) => {
      const p = document.createElement("p");
      p.textContent = par.trim();
      return p;
    }).filter((p) => p.textContent));
  }

  /* ---------- Estatísticas (GoatCounter, opcional) ---------- */
  function ligarEstatisticas(codigo) {
    let c = String(codigo || "").trim();
    if (!c) return;
    const m = c.match(/^(?:https?:\/\/)?([a-z0-9-]+)\.goatcounter\.com/i);
    if (m) c = m[1];
    if (!/^[a-z0-9-]+$/i.test(c)) { console.warn("[Sorelle] Código do GoatCounter inválido:", codigo); return; }
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return; // não conta testes locais
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.dataset.goatcounter = "https://" + c + ".goatcounter.com/count";
    document.head.appendChild(s);
  }
  function contar(evento, titulo) {
    const gc = window.goatcounter;
    if (gc && typeof gc.count === "function") {
      gc.count({ path: String(evento).replace(/^\/+/, ""), title: titulo || evento, event: true });
    }
  }

  function iniciar(D) {
    const G = D.geral;

    // Cores dos quadros provisórios (enquanto a peça não tem foto)
    const CORES = [
      ["var(--areia)", 1.5], ["var(--oliva)", 2.2], ["var(--terracota)", 2.4],
      ["var(--marrom)", 2.4], ["var(--ouro)", 1.6],
    ];

    ligarEstatisticas(G.goatcounter);

    /* ---------- WhatsApp ---------- */
    const numero = String(G.whatsapp || "").replace(/\D/g, "");
    if (!numero) console.warn("[Sorelle] Configure o número do WhatsApp (painel → Contato e avisos).");

    const linkWhats = (texto) => (numero ? "https://wa.me/" + numero : "https://wa.me/") + "?text=" + encodeURIComponent(texto);
    const M = Object.assign({
      padrao: "Olá, Sorelle! 🌼 Vim pelo site e gostaria de fazer um pedido.\n\n",
      peca: "Olá, Sorelle! 🌼 Vim pelo site e me interessei pela peça “{peca}”.\n\n",
      personalizado: "Olá, Sorelle! 🌼 Vim pelo site e tenho uma ideia de peça personalizada.\n\n",
      quantidade: "Olá, Sorelle! 🌼 Vim pelo site e gostaria de um orçamento para encomenda em quantidade.\n\n",
    }, G.mensagens || {});
    const msgPeca = (titulo) => String(M.peca).split("{peca}").join(titulo);

    function prepararLink(a, texto, evento) {
      a.href = linkWhats(texto);
      a.target = "_blank";
      a.rel = "noopener";
      a.dataset.evento = evento;
    }

    // Conta todos os cliques que abrem o WhatsApp ou compartilham
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-evento]");
      if (a) contar(a.dataset.evento, a.dataset.eventoTitulo || a.textContent.trim());
    });

    /* ---------- Aviso (com datas opcionais) ---------- */
    const av = G.aviso || {};
    const ini = dataISO(av.inicio), fim = dataISO(av.fim), hoje = hojeISO();
    if (av.ativo && av.texto && (!ini || hoje >= ini) && (!fim || hoje <= fim)) {
      const el = $("#aviso");
      el.textContent = av.texto;
      el.hidden = false;
    }

    /* ---------- Peças ---------- */
    const usados = {};
    const trabalhos = lista(D.trabalhos.trabalhos)
      .filter((t) => t && t.titulo)
      .map((t) => {
        let slug = slugify(t.titulo);
        usados[slug] = (usados[slug] || 0) + 1;
        if (usados[slug] > 1) slug += "-" + usados[slug];
        const midia = lista(t.fotos).map(caminho).filter(Boolean).map((src) => ({ tipo: "foto", src }));
        const video = caminho(lista(t.video)[0]);
        if (video) midia.push({ tipo: "video", src: video });
        const selo = ["Pronta entrega", "Sob encomenda"].includes(t.disponibilidade) ? t.disponibilidade : "";
        return Object.assign({}, t, { slug, midia, selo, preco: String(t.preco || "").trim() });
      });

    function criarMidia(t, indice, idx, ampliada) {
      const div = document.createElement("div");
      div.className = "peca";
      const item = t.midia[idx];
      if (item && item.tipo === "foto") {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = t.titulo + (t.descricao ? " — " + t.descricao : "");
        img.loading = ampliada ? "eager" : "lazy";
        img.decoding = "async";
        div.appendChild(img);
      } else if (item && item.tipo === "video") {
        const v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.setAttribute("playsinline", "");
        v.setAttribute("aria-label", "Vídeo: " + t.titulo);
        if (ampliada) {
          v.src = item.src;
          v.controls = true; v.autoplay = true; v.loop = true;
        } else {
          v.src = item.src + "#t=0.1";
          v.preload = "metadata";
        }
        div.appendChild(v);
      } else {
        const [cor, brilho] = CORES[indice % CORES.length];
        div.classList.add("peca--vazia");
        div.style.setProperty("--cor", cor);
        div.style.setProperty("--brilho", brilho);
        div.setAttribute("role", "img");
        div.setAttribute("aria-label", t.titulo);
      }
      return div;
    }

    function criarCapa(t, i) {
      const capa = criarMidia(t, i, 0, false);
      if (t.selo) {
        const s = document.createElement("span");
        s.className = "selo-peca" + (t.selo === "Pronta entrega" ? " selo-peca--pronta" : "");
        s.textContent = t.selo;
        capa.appendChild(s);
      }
      if (t.midia.some((m) => m.tipo === "video")) {
        const p = document.createElement("span");
        p.className = "tem-video";
        p.setAttribute("aria-hidden", "true");
        p.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
        capa.appendChild(p);
      }
      return capa;
    }

    /* ---------- Sobre ---------- */
    {
      const S = D.sobre;
      if (S.titulo) $("#sobre-titulo").textContent = S.titulo;
      if (S.texto) paragrafos($("#sobre-paragrafos"), S.texto);
      const foto = caminho(S.foto);
      if (foto) {
        const img = document.createElement("img");
        img.src = foto;
        img.alt = S.titulo || "Quem faz as peças da Sorelle";
        img.loading = "lazy";
        $(".sobre__imagem").replaceChildren(img);
      }
    }

    /* ---------- Encomendas em quantidade ---------- */
    {
      const E = D.encomendas;
      const secao = $("#encomendas");
      if (E.ativo === false || !E.titulo) {
        secao.hidden = true;
        $$('a[href="#encomendas"]').forEach((a) => a.remove());
      } else {
        $("#encomendas-titulo").textContent = E.titulo;
        if (E.texto) paragrafos($("#encomendas-texto"), E.texto);
        const ul = $("#encomendas-ocasioes");
        lista(E.ocasioes).filter(Boolean).forEach((o) => {
          const li = document.createElement("li");
          li.textContent = o;
          ul.appendChild(li);
        });
        const foto = caminho(E.foto);
        if (foto) {
          const img = document.createElement("img");
          img.src = foto;
          img.alt = E.titulo;
          img.loading = "lazy";
          $(".encomendas__imagem").replaceChildren(img);
          $(".encomendas__imagem").classList.add("com-foto");
        }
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
      b.appendChild(criarCapa(t, i));
      b.addEventListener("click", () => abrir(i));
      mosaico.appendChild(b);
    });

    /* ---------- Galeria ---------- */
    const galeria = $("#galeria");
    trabalhos.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = "card surge";
      li.id = "peca-" + t.slug;

      const b = document.createElement("button");
      b.type = "button";
      b.className = "card__botao";
      b.setAttribute("aria-label", "Ver detalhes: " + t.titulo);
      b.appendChild(criarCapa(t, i));
      b.addEventListener("click", () => abrir(i));

      const info = document.createElement("div");
      info.className = "card__info";
      info.innerHTML =
        '<div><p class="card__cat"></p><h3 class="card__titulo"></h3><p class="card__preco"></p></div>' +
        '<a class="card__pedir"><svg class="ico" aria-hidden="true"><use href="#ico-whats"/></svg>Quero uma assim</a>';
      $(".card__cat", info).textContent = t.categoria || "";
      $(".card__titulo", info).textContent = t.titulo;
      const preco = $(".card__preco", info);
      if (t.preco) preco.textContent = t.preco; else preco.remove();
      const pedir = $(".card__pedir", info);
      prepararLink(pedir, msgPeca(t.titulo), "whatsapp-peca-" + t.slug);
      pedir.dataset.eventoTitulo = "WhatsApp: " + t.titulo;
      pedir.setAttribute("aria-label", "Pedir pelo WhatsApp: " + t.titulo);

      li.append(b, info);
      galeria.appendChild(li);
    });

    /* ---------- Filtros ---------- */
    const filtros = $("#filtros");
    const opcoes = [{ nome: "Todos", ok: () => true }];
    [...new Set(trabalhos.map((t) => t.categoria).filter(Boolean))]
      .forEach((cat) => opcoes.push({ nome: cat, ok: (t) => t.categoria === cat }));
    if (trabalhos.some((t) => t.selo === "Pronta entrega")) {
      opcoes.push({ nome: "Pronta entrega", ok: (t) => t.selo === "Pronta entrega", especial: true });
    }
    if (opcoes.length > 2) {
      opcoes.forEach((op, k) => {
        const f = document.createElement("button");
        f.type = "button";
        f.className = "filtro" + (op.especial ? " filtro--especial" : "");
        f.setAttribute("role", "tab");
        f.setAttribute("aria-selected", k === 0 ? "true" : "false");
        f.textContent = op.nome;
        f.addEventListener("click", () => {
          $$(".filtro", filtros).forEach((x) => x.setAttribute("aria-selected", x === f ? "true" : "false"));
          $$(".card", galeria).forEach((c, i) => (c.hidden = !op.ok(trabalhos[i])));
        });
        filtros.appendChild(f);
      });
    }

    /* ---------- Visualização ampliada + link próprio de cada peça ---------- */
    const lb = $("#lightbox");
    let atual = -1, midiaAtual = 0;
    const urlBase = () => location.href.split("#")[0];
    const linkPeca = (t) => urlBase() + "#peca/" + t.slug;

    function mostrarMidia() {
      const t = trabalhos[atual];
      const n = Math.max(1, t.midia.length);
      $("#lb-foto").replaceChildren(criarMidia(t, atual, midiaAtual, true));
      $("#lb-ant").hidden = $("#lb-prox").hidden = n < 2;
      $("#lb-pontos").innerHTML = n < 2 ? "" : t.midia.map((m, k) =>
        '<span class="' + (k === midiaAtual ? "ativo" : "") + (m.tipo === "video" ? " video" : "") + '"></span>').join("");
    }

    function abrir(i) {
      atual = i; midiaAtual = 0;
      const t = trabalhos[i];
      $("#lb-cat").textContent = t.categoria || "";
      $("#lb-titulo").textContent = t.titulo;
      $("#lb-desc").textContent = t.descricao || "";
      const lbPreco = $("#lb-preco");
      lbPreco.textContent = t.preco;
      lbPreco.hidden = !t.preco;
      const lbSelo = $("#lb-selo");
      lbSelo.textContent = t.selo;
      lbSelo.hidden = !t.selo;
      lbSelo.classList.toggle("selo-peca--pronta", t.selo === "Pronta entrega");
      const botao = $("#lb-botao");
      prepararLink(botao, msgPeca(t.titulo), "whatsapp-ampliada-" + t.slug);
      botao.dataset.eventoTitulo = "WhatsApp (ampliada): " + t.titulo;
      $("#lb-compartilhar-msg").textContent = "";
      mostrarMidia();
      if (!lb.open) {
        if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
      }
      history.replaceState(null, "", "#peca/" + t.slug);
      contar("peca-vista-" + t.slug, "Peça vista: " + t.titulo);
    }

    function fechar() {
      if (lb.open) lb.close();
    }
    lb.addEventListener("close", () => {
      $$("video", lb).forEach((v) => v.pause());
      if (location.hash.startsWith("#peca/")) history.replaceState(null, "", urlBase());
      atual = -1;
    });

    function mudarMidia(d) {
      const n = trabalhos[atual] ? trabalhos[atual].midia.length : 0;
      if (n < 2) return;
      midiaAtual = (midiaAtual + d + n) % n;
      mostrarMidia();
    }
    $("#lb-ant").addEventListener("click", () => mudarMidia(-1));
    $("#lb-prox").addEventListener("click", () => mudarMidia(1));
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.closest("[data-fechar]")) fechar();
    });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") mudarMidia(-1);
      if (e.key === "ArrowRight") mudarMidia(1);
    });
    let toqueX = null;
    lb.addEventListener("touchstart", (e) => (toqueX = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (toqueX === null) return;
      const dx = e.changedTouches[0].clientX - toqueX;
      if (Math.abs(dx) > 40) mudarMidia(dx < 0 ? 1 : -1);
      toqueX = null;
    });

    // Compartilhar a peça (link que já abre a peça ampliada)
    $("#lb-compartilhar").addEventListener("click", async () => {
      const t = trabalhos[atual];
      if (!t) return;
      const url = linkPeca(t);
      const msg = $("#lb-compartilhar-msg");
      contar("compartilhar-" + t.slug, "Compartilhar: " + t.titulo);
      if (navigator.share) {
        try { await navigator.share({ title: "Sorelle · " + t.titulo, text: t.titulo + " · Sorelle arte e decoração", url }); return; }
        catch (err) { if (err && err.name === "AbortError") return; }
      }
      try {
        await navigator.clipboard.writeText(url);
        msg.textContent = "Link copiado! É só colar no WhatsApp ou no Instagram.";
      } catch (err) {
        msg.textContent = url;
      }
    });

    // Abrir direto pelo link (…#peca/nome-da-peca)
    function abrirPeloEndereco() {
      const m = location.hash.match(/^#peca\/(.+)$/);
      if (!m) { if (lb.open) fechar(); return; }
      const slug = decodeURIComponent(m[1]);
      const i = trabalhos.findIndex((t) => t.slug === slug);
      if (i >= 0 && i !== atual) {
        const card = document.getElementById("peca-" + slug);
        if (card) card.scrollIntoView({ block: "center" });
        abrir(i);
      }
    }
    window.addEventListener("hashchange", abrirPeloEndereco);
    abrirPeloEndereco();

    /* ---------- Depoimentos ---------- */
    const deps = lista(D.depoimentos.depoimentos).filter((d) => d && d.texto);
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
    lista(D.perguntas.perguntas).filter((p) => p && p.pergunta).forEach((p, i) => {
      const det = document.createElement("details");
      if (i === 0) det.open = true;
      det.innerHTML = "<summary></summary><p></p>";
      $("summary", det).textContent = p.pergunta;
      $("p", det).textContent = p.resposta || "";
      lp.appendChild(det);
    });
    if (!lp.children.length) $("#duvidas").hidden = true;

    /* ---------- Rodapé ---------- */
    if (G.instagram) {
      const user = String(G.instagram).trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
      const url = "https://instagram.com/" + encodeURIComponent(user);
      // rodapé
      const li = $("#link-instagram");
      const a = $("a", li);
      a.href = url;
      a.dataset.evento = "instagram-rodape";
      $("span", li).textContent = "@" + user;
      li.hidden = false;
      // cabeçalho fixo
      const topoInsta = $("#topo-insta");
      topoInsta.href = url;
      topoInsta.dataset.evento = "instagram-topo";
      topoInsta.setAttribute("aria-label", "Instagram da Sorelle: @" + user);
      $("span", topoInsta).textContent = "@" + user;
      topoInsta.hidden = false;
    }
    if (G.cidade) {
      const li = $("#cidade");
      $("span", li).textContent = G.cidade;
      li.hidden = false;
    }
    $("#ano").textContent = new Date().getFullYear();

    /* ---------- Botões gerais do WhatsApp ---------- */
    $$(".js-whats").forEach((a) => {
      const tipo = a.dataset.tipo || "padrao";
      prepararLink(a, M[tipo] || M.padrao, "whatsapp-" + (a.dataset.origem || tipo));
    });

    /* ---------- Cabeçalho e botão flutuante ---------- */
    const topo = $("#topo");
    const flutuante = $(".flutuante");
    let heroVisivel = true, finalVisivel = false;
    const atualizarFlutuante = () => flutuante.classList.toggle("visivel", !heroVisivel && !finalVisivel);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { heroVisivel = e.isIntersecting; atualizarFlutuante(); }).observe($(".hero__acoes"));
      new IntersectionObserver(([e]) => { finalVisivel = e.isIntersecting; atualizarFlutuante(); }, { threshold: 0.3 }).observe($(".final"));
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
