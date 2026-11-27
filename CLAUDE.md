# palavras

Jogo de adivinhar palavras de 5 letras em **português e inglês**, site estático publicado no GitHub Pages.

## Stack

- HTML, CSS e JavaScript puros, sem build e sem dependências.
- Publicado direto da branch `main` (raiz) no GitHub Pages.
- Arquivos: `index.html` (telas), `style.css`, `app.js` (lógica), `words.js` (listas geradas).

## Como funciona

- Tela inicial: o jogador escolhe o idioma (PT ou EN) antes de jogar.
- Jogo contínuo, sem modo diário: as palavras não se repetem até acabar a lista do idioma.
- Progresso salvo em `localStorage` por idioma: `palavras:<lang>:progress` (`done` + palavra atual) e `palavras:<lang>:stats`.
- Letras cinza (fora da palavra) ficam desativadas no teclado.
- Tema claro/escuro segue o sistema (`prefers-color-scheme`).
- Layout mobile-first (`100dvh`, safe areas).

## Listas de palavras

- `words.js` é gerado por `tools/build-words.js`; não editar à mão. As URLs das listas de origem estão no topo do script.
- Somente palavras reais: PT = fserb/pt-br (léxico), EN = ENABLE.
- PT sem plurais e sem femininos derivados (`lindo` sim, `linda`/`casas` não). Feminino fica quando é substantivo próprio (`porta`, `conta`): lista `femKeep` no script.
- Sem conjugações em PT: verbo só no infinitivo (`cavar` sim, `cavou` não). Forma verbal que também é substantivo (`porta`, `apoio`) fica se for verbete do tesauro LibreOffice.
- Respostas = palavras comuns (ranking de frequência) com blocklist manual de nomes próprios, estrangeirismos e palavrões no script. Respostas EN sem passado nem terminação `-s`.
- Acentos: o jogador digita sem acento; a comparação usa a forma normalizada e a palavra acentuada é exibida.

## Regras do projeto

- Tudo precisa funcionar como site estático, sem etapa de build.
- Nome e visual próprios do projeto; não copiar nome, arte ou visual de outros jogos.
