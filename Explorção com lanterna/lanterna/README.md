# Lanterna

Jogo de exploração em labirintos que roda direto no navegador. Você desce às catacumbas de Brasa com uma lanterna, procura as chaves de cada fase e tenta libertar a rainha do Reino Azul Celeste, capturada pelo Reino Vermelho.

Sem dependências, sem instalação e sem build: só HTML, CSS e JavaScript puro.

## Como rodar

1. Deixe os três arquivos na mesma pasta: `index.html`, `style.css` e `script.js`.
2. Abra o `index.html` em qualquer navegador moderno.

Para publicar, basta hospedar a pasta em qualquer serviço de páginas estáticas (GitHub Pages, Netlify etc.).

## Objetivo

Percorra **10 fases**. Em cada uma, pegue todas as chaves espalhadas pelo labirinto para destrancar a porta de saída e chegue até ela. Na 10ª fase, a porta é a cela da rainha.

## Controles

| Ação | Teclado | Toque / mouse |
|---|---|---|
| Mover | Setas ou `W` `A` `S` `D` | Botões direcionais na tela |
| Pausar / continuar | `P` ou `Esc` | Botão **Pausa** |

Em computadores com mouse, os botões direcionais ficam ocultos. Em telas de toque, eles aparecem abaixo do jogo.

## Regras

- **Lanterna:** você só enxerga um raio ao redor, e as paredes bloqueiam a luz. O que já foi visto continua no mapa, mais escuro.
- **Chaves:** cada fase tem `2 + fase ÷ 2` chaves (arredondado para baixo). Cada chave vale 100 pontos.
- **Frascos de óleo:** aumentam o alcance da luz por tempo limitado (10 segundos) e dão 50 pontos. Quanto mais avançada a fase, mais frascos aparecem.
- **Vigias:** soldados do Reino Vermelho patrulham o labirinto e, se estiverem perto e com linha de visão, perseguem você. Se tocarem em você, perde uma vida e volta ao início, com alguns segundos de proteção.
- **Fim de fase:** ao sair, ganha 200 pontos mais 50 por vida restante.
- **Fim de jogo:** acaba quando as vidas chegam a zero.
- **Dificuldade crescente:** os labirintos crescem até a fase 8, e o número de vigias (até 5) e a velocidade deles aumentam ao longo das fases.

## Dificuldades

| Modo | Vidas | Luz | Vigias | Observação |
|---|---|---|---|---|
| Fácil | 5 | Ampla | Começam em 0 | Sem vigias nas duas primeiras fases |
| Normal | 3 | Média | Começam em 1 | Perseguem de perto |
| Difícil | 2 | Curta | Começam em 2 | Rápidos e perseguem de longe |

## Personagens

Cada personagem tem formato, atributos e uma habilidade própria.

| Personagem | Perfil | Habilidade |
|---|---|---|
| **Lia**, a exploradora | Equilibrada em tudo | Já começa cada fase com a porta de saída marcada no mapa |
| **Rui**, o batedor | Muito rápido, enxerga menos | Cada chave vale 150 pontos |
| **Mara**, a faroleira | Luz enorme, passos lentos | O frasco de óleo dura 16 segundos |
| **Nox**, a sombra | Furtiva | Os vigias só a percebem a menos da metade da distância normal |
| **Bram**, o guardião | Resistente, mas lento | 2 vidas extras e cerca de 3 segundos de proteção após ser atingido |

## Estrutura do projeto

```
.
├── index.html   # estrutura da página, painel de status e botões direcionais
├── style.css    # visual, tema claro/escuro e layout responsivo
└── script.js    # lógica do jogo, geração de labirintos, desenho no canvas
```

## Detalhes técnicos

- Os labirintos são gerados aleatoriamente a cada fase (busca em profundidade, com algumas paredes removidas para criar mais de um caminho).
- Todo o desenho, incluindo os personagens, é feito em `<canvas>` com código; não há imagens externas.
- O tamanho do tabuleiro se adapta à janela: até 860 px em computadores com mouse e até 560 px em telas de toque.
- O visual acompanha o tema claro ou escuro do sistema.

## Personalização rápida

Tudo fica no começo do `script.js`:

- **Dificuldades:** objeto `DIFF` (vidas, alcance da luz, vigias, velocidade e distância de perseguição).
- **Personagens:** objeto `CHARS` (velocidade, luz, furtividade, vidas extras). Textos e habilidades ficam em `EX`.
- **Número de fases:** constante `MAX`.
- **Tamanho máximo do tabuleiro:** função `boardSize()`.
- **Cores do jogo:** objeto `C`.
