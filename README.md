<p align="center">
  <img src="assets/marca/logo.png" alt="Sorelle arte e decoração" width="260">
</p>

<h1 align="center">Site da Sorelle</h1>

<p align="center"><b>Você não precisa mexer em nada nesta página.</b><br>
Para mudar o site, use o painel de edição pelo link abaixo.</p>

---

## ✏️ [Clique aqui para EDITAR o site](https://app.pagescms.org/github/Joaq37/sorelle/main)

Abre o **painel de edição**, com formulários simples, sem código. Ou vá direto para uma parte:

| Menu do painel | O que dá para mudar |
|---|---|
| [**Trabalhos (portfólio)**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/trabalhos) | adicionar peças, fotos, nomes, categorias e destaques |
| [**Contato e avisos**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/geral) | WhatsApp, Instagram, cidade, aviso do topo (Natal, Dia das Mães…) |
| [**Sobre nós**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/sobre) | texto e foto de quem faz as peças |
| [**Depoimentos**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/depoimentos) | depoimentos de clientes |
| [**Perguntas frequentes**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/perguntas) | dúvidas e respostas |

Depois de editar, clique em **Save** (salvar). O painel pode estar em inglês: *Add* = adicionar, *Remove* = apagar.

> **Primeira vez?** Use o link do **e-mail de convite** do Pages CMS e entre com esse mesmo e-mail.
> Não precisa de conta no GitHub.

---

## 🌐 [Clique aqui para VER o site](https://joaq37.github.io/sorelle/)

As mudanças aparecem em **1 ou 2 minutos** depois de salvar. Se não aparecerem, recarregue a página.

📱 No celular, abra o site e o painel e use **"Adicionar à tela inicial"** nos dois:
fica um ícone para ver e outro para editar.

---

## 💡 Dicas

**Fotos** (é o que mais traz pedidos)
- Luz natural, perto da janela, sem flash. Fundo liso e claro.
- Quadradas ou em pé. A primeira foto da peça é a capa.
- Uma foto da peça **no ambiente** (na parede, na mesa) vende mais que só a peça.
- Fotos de celular são pesadas: mande para você mesma no WhatsApp e salve de volta antes de enviar.

**Cuidados**
- Escreva a **categoria sempre igual** ("Decoração", não "decoracao"), senão vira outro filtro.
- Ligue **Destaque no topo** em no máximo 3 peças, as mais bonitas.
- Na mensagem do botão "Quero uma assim", **não apague o `{peca}`**: é ali que entra o nome da peça.
- Depoimentos: só reais, com permissão da cliente. Se apagar todos, a seção some do site.

---

<details>
<summary><b>🔧 Parte técnica</b> (só para quem cuida do site)</summary>

### Arquivos

```
index.html        estrutura da página
.pages.yml        configuração do painel (quais campos aparecem em cada menu)
dados/*.json      conteúdo do site, editado pelo painel
js/site.js        lê os dados e monta a página
css/estilo.css    cores e visual (paleta da marca no topo do arquivo)
assets/marca/     logo, ícone, favicon, imagem de prévia do link
assets/fotos/     fotos enviadas pelo painel
```

Publicado pelo **GitHub Pages** a partir da branch `main`. Cada vez que algo é salvo no painel,
vira um commit e o site é republicado sozinho. Se uma mudança não aparecer, veja se a publicação
deu erro em [Actions](https://github.com/Joaq37/sorelle/actions).

### Painel (Pages CMS)
- Acesso de quem é dono: login com GitHub em **app.pagescms.org** (app instalado só neste repositório).
- Convidar alguém: **Collaborators → Invite collaborator** → e-mail. A pessoa não precisa de GitHub.
- Para mudar os campos do painel, edite o `.pages.yml`.

### Ver no computador
Abrir o `index.html` com dois cliques não funciona (o navegador bloqueia a leitura de `dados/`).
Dentro da pasta do site, rode `python -m http.server 8080` e abra `http://localhost:8080`.

### Endereço próprio (opcional)
Um domínio `.com.br` sai por cerca de R$ 40 por ano no **registro.br** e pode ser ligado ao
GitHub Pages sem custo extra. Se o endereço mudar, atualize `og:url`, `og:image` e `canonical`
no `index.html` e os links deste README.

### Fontes
A identidade usa **Abigail** e **Andalusia**, que não são gratuitas para web. O site usa
**Cormorant Garamond**, **Ms Madi** e **Montserrat** (Google Fonts). Com licença web das
originais, dá para trocar no topo do `css/estilo.css`.

</details>
