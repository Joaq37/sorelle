# Site da Sorelle: como editar e publicar

Este é um site simples (HTML, CSS e JavaScript). Não precisa de servidor, banco de dados
nem mensalidade: dá para hospedar de graça.

O conteúdo (peças, fotos, contato, textos) fica em arquivos de dados que são editados por um
**painel com formulários** (Pages CMS). Quem cuida do dia a dia não precisa ver código.

```
site/
├── index.html        → estrutura da página
├── .pages.yml        → configuração do painel de edição (quais campos aparecem)
├── dados/            → ★ conteúdo do site (editado pelo painel)
│   ├── trabalhos.json     peças do portfólio
│   ├── geral.json         WhatsApp, Instagram, cidade, aviso do topo, mensagens
│   ├── sobre.json         texto e foto do "Sobre nós"
│   ├── depoimentos.json
│   └── perguntas.json
├── js/site.js        → funcionamento do site (não precisa mexer)
├── css/estilo.css    → cores e visual
└── assets/
    ├── marca/        → logo, ícone, favicon, imagem de compartilhamento
    └── fotos/        → fotos das peças (o painel salva aqui)
```

---

## 1. Publicar o site (uma vez só, feito por quem cuida da parte técnica)

### GitHub Pages (grátis, sem limite de tempo)

1. Crie uma conta em **github.com**.
2. Clique em **New repository** → nome: `sorelle` → **Public** → *Create repository*.
3. Clique em **uploading an existing file** e arraste **todo o conteúdo da pasta `site/`**
   (o `index.html` precisa ficar na raiz do repositório, não dentro de outra pasta). *Commit changes*.
4. Confira se o arquivo **`.pages.yml`** apareceu na lista. Arquivos que começam com ponto às vezes
   ficam de fora no envio pelo navegador. Se não estiver lá: *Add file → Create new file*,
   nome `.pages.yml`, cole o conteúdo do arquivo e salve.
5. Vá em **Settings → Pages** → em *Branch* escolha `main` e `/ (root)` → *Save*.
6. Em 1 ou 2 minutos o site estará no ar em **`https://SEU-USUARIO.github.io/sorelle/`**.
7. Em `index.html` (lápis ✏️ no GitHub), troque o `og:image` pelo endereço completo da imagem
   (instrução no próprio arquivo). É o que faz aparecer a prévia bonita quando o link é
   compartilhado no WhatsApp.

## 2. Ligar o painel de edição (uma vez só)

1. Entre em **app.pagescms.org** e faça login com a mesma conta do GitHub.
2. Ele pede para instalar o app do Pages CMS no GitHub: escolha **Only select repositories** →
   `sorelle` → *Install*.
3. Abra o repositório `sorelle`. Os menus *Trabalhos*, *Contato e avisos*, *Sobre nós*,
   *Depoimentos* e *Perguntas frequentes* já aparecem.
4. Para dar acesso à sua mãe: menu **Collaborators → Invite collaborator** → e-mail dela → enviar.
   **Ela não precisa de conta no GitHub.** Ela recebe um e-mail com o link e entra usando esse
   mesmo endereço de e-mail.
   Dica: convide primeiro outro e-mail seu e faça uma edição de teste para ver como ela vai ver.

É gratuito (o plano grátis já inclui colaboradores e envio de fotos).

---

## 3. Guia rápido para quem vai editar (pode mandar para sua mãe)

Entre pelo link do e-mail de convite (ou em **app.pagescms.org**) e abra o projeto **sorelle**.

**Adicionar uma peça nova**
1. Menu **Trabalhos** → botão de adicionar (**+ Add**, no fim da lista de peças).
   O painel pode estar em inglês: *Add* = adicionar, *Save* = salvar, *Remove* = apagar.
2. Preencha **Nome da peça**, **Categoria** e uma **Descrição curta**.
3. Em **Fotos**, clique para enviar as fotos do celular ou do computador. A primeira é a capa.
4. Se for uma das mais bonitas, ligue **Destaque no topo do site** (no máximo 3 peças).
5. Clique em **Save** (Salvar). Em 1 ou 2 minutos aparece no site.

**Trocar o aviso do topo** (Natal, Dia das Mães…): menu **Contato e avisos** → *Aviso no topo*.
Desligue *Mostrar o aviso* quando não quiser aviso nenhum.

**Depoimentos**: menu **Depoimentos**. Só depoimentos reais, com permissão da cliente.
Se apagar todos, a seção some do site.

**Cuidados**
- Escreva a **categoria sempre igual** ("Decoração", não "decoracao"), senão vira outro filtro.
- Na mensagem do botão "Quero uma assim", **não apague o `{peca}`**: é ali que entra o nome da peça.
- Se o site não mudou depois de salvar, espere 2 minutos e recarregue a página.

**Dicas de foto (fazem muita diferença nos pedidos)**
- Luz natural, perto da janela, sem flash. Fundo liso e claro.
- Foto **quadrada ou em pé** (o site mostra no formato 4:5).
- Fotos de celular são pesadas e deixam o site lento. Para diminuir, mande a foto para você
  mesma no WhatsApp e salve de volta antes de enviar.
- Uma foto da peça **no ambiente** (na parede, na mesa) vende mais que só a peça.

---

## 4. Como o site ajuda a conseguir pedidos

| Estratégia | Onde está |
|---|---|
| Botão de pedido sempre à vista (topo fixo + botão flutuante no celular) | todo o site |
| Mensagem pronta no WhatsApp que **termina com um convite** ("O que eu gostaria: "), para a cliente só completar | Contato e avisos |
| Botão **"Quero uma assim"** em cada peça: a mensagem já chega com o nome da peça | galeria |
| Mosaico de destaques logo no topo: a cliente vê o trabalho antes de rolar | início |
| Faixa "Não achou o que procura?" para pedidos personalizados | após a galeria |
| "Como fazer seu pedido" em 3 passos: tira o medo de perguntar | meio da página |
| História de quem faz: cria confiança e conexão | Sobre nós |
| Depoimentos reais (prova social) | Depoimentos |
| Perguntas frequentes: responde as dúvidas antes que virem desistência | Perguntas frequentes |
| Aviso no topo para datas comemorativas | Contato e avisos |
| Imagem de prévia ao compartilhar o link + carregamento rápido no celular | automático |

**Divulgação:** coloque o link na **bio do Instagram**, no **WhatsApp Business** e no
**Perfil da Empresa no Google** (Google Maps), que é grátis e traz clientes da região.

### Endereço próprio (opcional, não é grátis)
Um domínio `.com.br` (ex.: `sorelle.com.br`) é registrado em **registro.br** e custa cerca de
R$ 40 por ano. O GitHub Pages permite ligar esse domínio sem custo extra.

---

## 5. Ver o site no computador

Como o conteúdo vem da pasta `dados/`, abrir o `index.html` com dois cliques **não funciona**
(o navegador bloqueia). Rode dentro da pasta `site/`:

```
python -m http.server 8080
```

e abra `http://localhost:8080`.

---

### Sobre as fontes
A identidade usa **Abigail** (títulos) e **Andalusia** (manuscrita). Elas não são gratuitas para web,
então o site usa duas parecidas do Google Fonts: **Cormorant Garamond** e **Ms Madi**,
com **Montserrat** nos textos. Se vocês tiverem a licença web das originais, dá para trocar
no topo do `css/estilo.css`.
