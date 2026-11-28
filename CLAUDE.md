# palavras

Jogo de adivinhar palavras de 5 letras em **português e inglês**, site estático publicado no GitHub Pages.

## Stack

- HTML, CSS e JavaScript puros, sem build e sem dependências.
- Publicado direto da branch `main` (raiz) no GitHub Pages.
- Arquivos: `index.html` (telas), `style.css`, `app.js` (lógica), `words.js` (listas geradas), `sw.js` (service worker), `manifest.webmanifest`, `icons/`.

## PWA

- Instalável (manifest + `apple-touch-icon` e `apple-mobile-web-app-title` no `index.html`, porque o iOS ignora ícones e nome do manifest) e funciona offline.
- `sw.js`: rede primeiro com cache de reserva (timeout de 3 s); pré-carrega os arquivos de `SHELL`. Arquivo novo servido pelo app entra em `SHELL`.
- Atualização igual ao scale-tracker/price-tracker, sem número de versão manual: a versão é um hash dos arquivos de `CORE` (`sw.js`, mensagem `check`). O app procura ao abrir e toda vez que volta do segundo plano (nunca por timer); a 1ª verificação grava a versão que a página roda. Achando outra, mostra a tela "Atualizando o Palavras" (mínimo 1,8 s) e recarrega, exceto com letras digitadas ou animação: espera a linha esvaziar ou o app ir para o segundo plano. Volta no mesmo idioma (`palavras:resume` em `sessionStorage`). Mudança no próprio `sw.js` entra pelo `controllerchange`.
- A Ajuda tem "Procurar atualização" e mostra a versão (hash).
- Ícones: fontes SVG em `icons/` (`icon.svg` arredondado, `maskable.svg` e `apple-touch.svg` sangrados) e `favicon.svg`; PNGs e `favicon.ico` gerados por `tools/build-icons.mjs` (instruções no topo do script).
- Para testar o service worker, sirva a pasta por HTTP em `localhost` (o `file://` não registra service worker).

## Como funciona

- Tela inicial: o jogador escolhe o idioma (PT ou EN) antes de jogar.
- Jogo contínuo, sem modo diário: as palavras não se repetem até acabar a lista do idioma.
- Progresso salvo em `localStorage` por idioma: `palavras:<lang>:progress` (`done` + palavra atual) e `palavras:<lang>:stats`.
- Letras cinza (fora da palavra) ficam desativadas no teclado.
- Tema claro/escuro segue o sistema (`prefers-color-scheme`).
- Layout mobile-first (`100dvh`, safe areas).
- Teclado igual ao do iPhone: grade de 20 colunas, letras do mesmo tamanho em todas as linhas, apagar no fim da 3ª linha e ENTER sozinho na 4ª, embaixo dele.

## Listas de palavras

- `words.js` é gerado por `tools/build-words.js`; não editar à mão. As URLs das listas de origem estão no topo do script.
- Somente palavras reais: PT = fserb/pt-br (léxico), EN = ENABLE.
- PT sem plurais e sem femininos derivados (`lindo` sim, `linda`/`casas` não). Feminino fica quando é substantivo próprio (`porta`, `conta`): lista `femKeep` no script.
- Sem conjugações em PT: verbo só no infinitivo (`cavar` sim, `cavou` não). Forma verbal que também é substantivo (`porta`, `apoio`) fica se for verbete do tesauro LibreOffice.
- Respostas = palavras comuns (ranking de frequência) com blocklist manual de nomes próprios, estrangeirismos e palavrões no script. Respostas EN sem passado nem terminação `-s`.
- Sem nomes de pessoa nas respostas: prenome das listas de nomes (IBGE para PT, `first-names.txt` para EN) sai automaticamente, exceto palavras comuns revisadas em `ptNameKeep`/`enNameKeep`. Nome que as listas não cobrem (mitologia, personagens, lugares) vai na blocklist.
- Palavra que sai das respostas e estava sorteada sem tentativas é trocada ao abrir o jogo.
- Acentos: o jogador digita sem acento; a comparação usa a forma normalizada e a palavra acentuada é exibida.

## Regras do projeto

- Tudo precisa funcionar como site estático, sem etapa de build.
- Nome e visual próprios do projeto; não copiar nome, arte ou visual de outros jogos.
- Visual (passada unslop): papel e tinta, cor só nas peças (azul = certa, laranja = fora de lugar) e no botão principal. Espaçamento na grade de 4px, pesos 400–600, bordas de UI como hairline (`--line`), ícones lucide 18px com traço 1.75 (classe `.ic`), uma curva de animação (`--ease`). Textos de interface sem exclamação e sem ponto final em frase curta.
