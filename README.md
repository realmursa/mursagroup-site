# Mursa Group — site institucional

Página única em HTML, CSS e JavaScript puros. Não tem build nem bibliotecas.

## Arquivos
- `index.html`: estrutura das seções.
- `css/style.css`: visual e animações.
- `css/mursa-footer.css`: rodapé padrão Mursa Group.
- `js/data.js`: **todo o conteúdo** (ebooks, frentes, SKL Team, Elevats, história e valores).
- `js/main.js`: monta o conteúdo e controla as animações.

## Seções
1. **Abertura:** um universo infinito, com miniaturas animadas do monograma Mursa (com brilho, girando e flutuando) vindo em direção à tela. Embaixo, um relevo de energia: linhas de luz pêssego que ondulam, seguem o mouse e soltam uma onda a cada clique. Segure o clique (ou o dedo) para acelerar. O monograma Mursa fica no centro, com as 7 frentes em órbita.
2. **Faixa, números, sobre e frentes:** mundo Mursa Group, em pêssego e preto.
3. **Marcas:** três portas, uma para cada mundo.
4. **Mundo SKL Team:** o site assume a identidade da SKL. As cores vêm do próprio logotipo (#73F9E0, #00F5CB, #01D1DA e #03B3D9), com arena em HUD, colmeia, raios e "escolha sua frente". A logo continua intacta, com efeitos só ao redor.
5. **Mundo Elevats:** cores oficiais (#2140FF, #FF5B3A, #0B0C19, #F2F3FF), fontes Unbounded e Inter, bolhas de conversa subindo, método em ciclo e painel no estilo Discord. O orçamento é grátis e isso aparece sempre.
6. **Mundo Biblioteca:** você fica dentro de um anel 3D de capas. Ao rolar, deslizar ou usar as setas, cada ebook assume a identidade da própria capa (cores do fundo, destaque e texto). Embaixo vem a grade "Todos de uma vez": mostra só as capas, com filtro por tema e um botão "Ver mais". Ao passar o mouse (ou no primeiro toque no celular), a capa vira um card com tema, título, descrição e "Ver produto".
7. **Afiliados (dentro da biblioteca):** não é uma seção separada. Dentro da Biblioteca, antes da grade "Todos de uma vez", um painel dourado mostra a comissão de 50% com número animado, os 4 passos e a fita. Cada capa da grade tem embaixo o botão "50% · Quero vender", que leva ao cadastro de afiliado na Kiwify, e a vitrine 3D tem o botão "Seja afiliado". Os links ficam no campo `aff` de cada ebook, no `js/data.js`, e a porcentagem em `MURSA_AFILIADOS`.
8. **Valores e final:** a descrição de cada valor aparece só ao passar o mouse (ou ao tocar, no celular).

As cores do topo, da barra de progresso e da luz mudam em cada mundo.

## Links dos produtos
Os links seguem o padrão `MURSA_BASE_URL` + `slug`, por exemplo `https://mursagroup.com/lucrando-com-ia`.
Os slugs dos ebooks novos ainda são sugestões. Confira `lucrando-com-ia`, `cao-obediente` e `cliente-fiel` no `data.js`.

## Adicionar um ebook
1. Coloque a capa (320×480) em `assets/img/capas/`.
2. Copie um bloco em `MURSA_EBOOKS` dentro do `js/data.js`.
3. Ajuste o campo `colors` com as cores da capa: `bg` é o fundo, `bg2` o fundo secundário, `acc` o destaque e `ink` a cor do texto.

A faixa, os números, os filtros e a biblioteca se atualizam sozinhos.

## Bootstrap 5 / Bootstrap Studio
- **Nomes de classe:** nenhum é igual aos do Bootstrap. O site usa o prefixo `mg-`, a SKL usa `sk-`, a Elevats usa `ev-`, a biblioteca usa `bk-` e os afiliados usam `af-`.
- **Base:** usa `html + elemento`, que vence o reboot do Bootstrap e perde para as classes do site.
- **Cores:** títulos, cartões, botões e links têm cor explícita em todos os estados.
- **Rodapé:** usa de propósito utilitários do Bootstrap (`d-flex`, `gap-3`, `mb-0`…). O `mursa-footer.css` reproduz esses utilitários quando o Bootstrap não está carregado.
- **Teste:** o site foi testado com o Bootstrap carregado antes e depois do `style.css`, e o visual ficou idêntico nos dois casos.

## Passagens entre capítulos
`js/seams.js` cria uma passagem animada (classe `mg-seam`) antes de cada seção: nome do capítulo letra por letra, linha de luz, faíscas e fundo que funde as cores. Para mudar nomes, cores ou fontes, edite a lista `CHAPTERS` no início do arquivo.
