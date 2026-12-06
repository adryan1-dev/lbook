# Design: Lbook

Direção: **caderno editorial**. O app tem a cara de uma revista literária impressa em papel creme, com as cores do logo. Estas regras complementam `PRODUCT.md` e `../CONTEXT.md`.

## Marca
- O logo (`public/lbook-logo.svg`) é formado por três lombadas (berry, coral e areia) sobre uma prateleira navy, com um fitilho coral. O wordmark é um slab: "L" navy e "book" berry.
- O ícone (`public/lbook-icon.svg`) é o favicon.
- O wordmark nunca é recomposto em texto. Use o componente `<Logo>` em `components/ui.jsx`.

## Cor (`src/index.css`, `@theme`)
| Token | Uso |
|---|---|
| `paper-50` `#fff5e9` | Fundo de toda tela, de painéis e de modais, com um grão estático por cima |
| `paper-100…300` | Superfícies secundárias e hover |
| `ink-900/700/500/400` | Texto: título, corpo, apoio e placeholder. O `ink-400` só aparece em texto grande ou decorativo. |
| `navy-600/700` | Ação primária e pins do mapa |
| `berry-600/700` | Acento: aba ativa, seleção, status, números de índice, foco e progresso |
| `coral-400` | Só o fitilho (Leitura em Lendo) e as faixas de aviso. Nunca em texto. |
| `sand-100/200` | Capa tipográfica, blocos de destaque (Link de lista) e seleção de texto |
| `sun-400` | Estrelas |
| `danger-500/600` | Excluir e revogar |

Fios de separação são `ink-900/10`. Um fio de 2px em `ink-900` marca o topo de uma lista.

## Tipografia
- **Zilla Slab** (`font-display`): títulos, nomes das Leituras, números (Média da leitura, contagens e índice), status em itálico e o texto da resenha. Combina com o slab do wordmark.
- **Instrument Sans** (`font-sans`): interface, rótulos e texto de apoio.
- Contagens das abas aparecem em sobrescrito (`Lido³`), nunca entre parênteses.
- Rótulos de seção usam `<SectionRule>`: slab itálico em berry seguido de um fio. Não se usa caixa-alta espaçada.

## Forma
- O raio padrão é `rounded-lg`. A capa usa `rounded-l-[3px] rounded-r-(--radius-book)`, mais a lombada `.lb-spine`.
- Não há pílulas nem `rounded-3xl`. Seções são separadas por fios e espaço, não por cards com borda.
- Sombra aparece só nas capas (`shadow-cover`) e nos painéis flutuantes (`shadow-panel`).
- Alvos de toque têm no mínimo 44px (`min-h-11`).

## Componentes base (`components/ui.jsx`)
- `buttonClass.{primary, accent, secondary, ghost, danger}`
- `fieldClass` e `labelClass`
- `SectionRule`, `Logo`, `Thiing`, `Footer`

Outros componentes compartilhados:
- `ListIndex`: a lista em formato de índice de revista, usada em Listas e na página pública
- `TypeCover`: a capa composta para Leituras sem foto

Quando um botão precisar mudar de display por breakpoint, envolva-o num wrapper (`hidden sm:block`). O `inline-flex` do `buttonClass` vence o `hidden` aplicado direto no botão.

## Ilustrações
- São ícones 3D da coleção [Thiings](https://www.thiings.co/things), salvos em `public/thiings/*.webp` (versão de 320px).
- Uso: estados vazios por status, login, mapa sem pins, Link de lista e link indisponível.
- A licença gratuita exige atribuição e uso não comercial. O crédito está no `Footer`.
- Nos controles pequenos continuam os ícones Lucide de `components/icons.jsx`.

## Movimento
Biblioteca única: **Motion** (`motion/react`), carregada com `LazyMotion` + `domMax` em modo `strict` (`main.jsx`). Use sempre `m.*`, nunca `motion.*`. O app inteiro fica dentro de `<MotionConfig reducedMotion="user">`: com movimento reduzido, sobram só fades.

Tokens em `src/lib/motion.js`: `spring.soft` (entradas), `spring.snappy` (indicadores e campos), `spring.cover` (capa), `easeOutQuart`, `staggerDelay` (40ms, teto de 12 itens), `rise` e `inViewOnce`.

Peças em `components/motion/`:
- `Reveal` entra quando chega à tela, uma vez só. `DrawnRule` desenha um fio da esquerda para a direita. `Collapse` abre e fecha campos de formulário com altura animada.
- `CountUp` conta até o número (contagens das abas, "8 leituras", Média da leitura).
- `SplitTitle` revela o título de página palavra a palavra.

Onde o movimento tem função:
- **A capa voa** do card para o detalhe (`layoutId` `cover-<id>`) e volta ao fechar. No mobile o detalhe sobe como bottom sheet, sem voo.
- **Modais** ficam num `AnimatePresence` em quem os abre: o `<dialog>` só fecha depois da saída. No mobile, o sheet fecha arrastando o handle.
- **A grade** reorganiza com `layout` ao trocar aba ou buscar. As capas inclinam seguindo o mouse (só ponteiro fino).
- **Abas e nav** têm um sublinhado berry que desliza (`layoutId` dentro de um `LayoutGroup` com id próprio).
- **Mapa:** os pins caem em sequência (`--i` no CSS); o selecionado pulsa e fica berry; o carrossel do popup desliza na direção da navegação.
- **Estrelas** acendem em sequência quando o usuário escolhe a nota; a barra de progresso cresce ao entrar em tela.

Regras: entradas de 300–600ms, hover e press de 150–200ms; animar só `transform`, `opacity` e `filter` (altura só via `Collapse`); reveals rodam uma vez; nada em loop além da flutuação das ilustrações (`.lb-float`). Conteúdo que entra com `whileInView` e pode ser impresso leva `print:opacity-100! print:transform-none!`.

## Mapa
O estilo positron é retingido em `tintMap()` (`MapView.jsx`): terra cor de papel, água navy clara e textos `ink-500`. O popup fica fora de `@layer` para vencer o CSS do MapLibre.

## Mobile (até 767px)
- Ficam centralizados: o cabeçalho de página, os estados vazios, o login e o rodapé.
- Formulários e listas continuam alinhados à esquerda dentro de um bloco centralizado.
- O botão "Adicionar à estante" sai do header e aparece em largura total abaixo do título.
