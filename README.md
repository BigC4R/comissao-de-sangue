# Comissão de Sangue

Jogo 2D em pixel art, de terror com toque de humor negro, que roda no navegador (PC e celular).

## História
Jordan é pai de família, casado e com 2 filhos, dono de um açougue na periferia de Viçosa-MG. Por trás da vida comum, ele esconde um segredo sombrio. Ao longo do jogo, precisa equilibrar a vida dupla com a vida em família, fugir da polícia e cumprir missões para o dono do açougue.

A violência é sempre sugerida, nunca explícita.

## Cenários (Viçosa-MG)
- Açougue do Jordan
- BJ (Bom Jesus), com a estátua do Cristo
- UFV
- Fundão (São José do Triunfo)
- Santa Rita
- Santo Antônio (Cantinho do Céu)
- Cenac
- Ponto e interior de ônibus

## Estrutura do jogo
- Missão introdutória, que não conta entre as demais
- 16 missões: 10 principais e 6 secundárias
- 2 finais, decididos pelas escolhas do jogador:
  - Final 1: Jordan cria um império e expande o negócio para fora do país
  - Final 2: Jordan é preso e tudo é descoberto

## Controles
- PC: setas ou WASD
- Celular: direcional e botão de ação na tela

## Estrutura do código
- `src/game/scenes/`: cenas do jogo (abertura, diálogo, jogo)
- `src/game/characters/`: base chibi e variações dos personagens
- `src/game/scenery/`: um arquivo por cenário
- `AGENTS.md` e `roadmap.md`: regras e planejamento do projeto

## Divisão do trabalho
- Aparência (sprites, cenários, telas): pixel art 2D, feita por código em canvas
- Funcionamento (missões, finais, lógica): em desenvolvimento por outros colaboradores

## Como contribuir
1. Peça acesso como colaborador ou faça um fork
2. Crie um branch para a sua mudança
3. Abra um pull request explicando o que mudou

Todos os personagens e eventos são fictícios.
