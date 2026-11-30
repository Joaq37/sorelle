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
| [**Trabalhos (portfólio)**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/trabalhos) | peças: fotos, vídeo, nome, categoria, preço, selo "Pronta entrega" e destaques |
| [**Contato e avisos**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/geral) | WhatsApp, Instagram, cidade, aviso do topo (com data para aparecer e sumir), mensagens |
| [**Encomendas em quantidade**](https://app.pagescms.org/github/Joaq37/sorelle/main/file/encomendas) | seção de lembrancinhas: texto, ocasiões e foto (ou esconder a seção) |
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
- Pode enviar a foto direto do celular: o site diminui sozinho e **apaga a localização** que o celular grava na foto.
- **Vídeo curto** (até uns 20 segundos) mostrando a peça ou o processo valoriza muito. Também é diminuído sozinho e fica sem som.

**Divulgar uma peça**
- Abra a peça no site e toque em **Compartilhar esta peça**: o link já abre direto nela.
  Ótimo para Stories, grupos e status do WhatsApp.

**Aviso do topo**
- Em *Contato e avisos*, preencha **Mostrar a partir de** e **Esconder depois de** e o aviso aparece e some sozinho
  (ex.: "Dia das Mães: encomendas até 30/04", de 01/04 a 30/04).

**Cuidados**
- Escreva a **categoria sempre igual** ("Decoração", não "decoracao"), senão vira outro filtro.
- Use o selo **Pronta entrega** só no que já está pronto: ele cria um filtro próprio no site.
- Ligue **Destaque no topo** em no máximo 3 peças, as mais bonitas.
- Na mensagem do botão "Quero uma assim", **não apague o `{peca}`**: é ali que entra o nome da peça.
- Depoimentos: só reais, com permissão da cliente. Se apagar todos, a seção some do site.

---

## 📊 Estatísticas (visitas e pedidos)

O site pode contar quantas pessoas visitam e **quais botões de WhatsApp são mais clicados**
(por peça). É grátis, não usa cookies e fica desligado até ser configurado:

1. Crie uma conta em **[goatcounter.com](https://www.goatcounter.com/signup)**. Em *Code*, escolha por exemplo `sorelle`.
2. No painel, em **Contato e avisos → Estatísticas (GoatCounter)**, escreva esse código e salve.
3. Veja os números em **sorelle.goatcounter.com** (troque pelo código escolhido).

Os cliques aparecem com nomes como `whatsapp-peca-guirlanda-de-natal` (botão de uma peça),
`whatsapp-hero` (botão do topo), `whatsapp-encomendas`, `peca-vista-...` (peça aberta) e `compartilhar-...`.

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
assets/videos/    vídeos enviados pelo painel
.github/workflows/publicar.yml     publicação no GitHub Pages
.github/scripts/otimizar_midia.py  diminui fotos e vídeos antes de publicar
```

### Publicação
Cada vez que algo é salvo no painel, vira um commit na `main` e o workflow **Publicar site**:
1. diminui fotos novas (máx. 1600 px, JPEG 82, sem EXIF/GPS; PNG sem transparência vira JPG)
   e vídeos novos (MP4 H.264, máx. 1280 px, sem som, máx. 60 s, sem metadados);
2. guarda as versões diminuídas no repositório (commit do `github-actions[bot]`),
   atualizando os caminhos em `dados/*.json` se a extensão mudou;
3. publica no GitHub Pages (Settings → Pages → Source: GitHub Actions), sem README e `.pages.yml`.

Arquivos já processados levam a marca `sorelle-otimizado` e não são processados de novo.
Se uma mudança não aparecer, veja se a publicação deu erro em [Actions](https://github.com/Joaq37/sorelle/actions)
(lá também dá para rodar de novo em *Run workflow*).

### Link de cada peça
`https://joaq37.github.io/sorelle/#peca/<nome-da-peca>`: o nome vem do título sem acentos
(peças com o mesmo título ganham `-2`, `-3`…). Trocar o título de uma peça muda o link dela.

### Painel (Pages CMS)
- Acesso de quem é dono: login com GitHub em **app.pagescms.org** (app instalado só neste repositório).
- Convidar alguém: **Collaborators → Invite collaborator** → e-mail. A pessoa não precisa de GitHub.
- Para mudar os campos do painel, edite o `.pages.yml`.

### Ver no computador
Abrir o `index.html` com dois cliques não funciona (o navegador bloqueia a leitura de `dados/`).
Dentro da pasta do site, rode `python -m http.server 8080` e abra `http://localhost:8080`.
As estatísticas não contam visitas feitas assim (localhost).

### Endereço próprio (opcional)
Um domínio `.com.br` sai por cerca de R$ 40 por ano no **registro.br** e pode ser ligado ao
GitHub Pages sem custo extra. Se o endereço mudar, atualize `og:url`, `og:image` e `canonical`
no `index.html` e os links deste README.

### Fontes
A identidade usa **Abigail** e **Andalusia**, que não são gratuitas para web. O site usa
**Cormorant Garamond**, **Ms Madi** e **Montserrat** (Google Fonts). Com licença web das
originais, dá para trocar no topo do `css/estilo.css`.

</details>
