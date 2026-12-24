# Corujinha PGM — bancada estática v1.3

## Autoridade documental e histórico

Esta pasta é uma bancada de distribuição e apresentação dos ativos homologados. O acervo de produção do projeto no Google Drive é a fonte canônica para identidade visual, metodologia, insumos, auditorias, aprovação e catálogo de ativos vigentes. Este README é documentação técnica de execução da publicação; não é um manual independente de criação de novos movimentos. Não promover uma imagem ou movimento histórico a vigente sem homologação e atualização do catálogo de origem.

Histórico da mesma bancada (horário de Brasília):
- [v1.0 — 15/12/2026, 10h23](https://github.com/CarlosRosset/samples/commit/1e5bdd87ca7887d889ea14bc1bcf40494d151594): seis movimentos anteriores.
- [v1.1 — 23/12/2026, 17h37](https://github.com/CarlosRosset/samples/commit/99715d8582d69a88460ca3a9706c9f25096e26d9): Listening atualizado.
- [v1.2 — 23/12/2026, 22h44](https://github.com/CarlosRosset/samples/commit/2525bb195c08951f90d473e3c8ea72a9eba8450e): Speaking atualizado.
- [v1.3 — 24/12/2026, 00h08](https://github.com/CarlosRosset/samples/commit/948d4c209b965fd38229d28cb296050527babe48): Idle atualizado, nove variações homologadas.

As versões anteriores ficam rastreáveis pelo histórico de commits; não são bancadas concorrentes. Esta consolidação documental de 24/12 não altera a versão v1.3, os arquivos de mídia, o manifesto ou o player.

## Execução
Abrir index.html via HTTPS (GitHub Pages) ou servidor localhost. Sem backend, áudio, LiveKit ou IA em tempo real. Nove animações: três variantes Idle homologadas, três variantes Listening homologadas e três variantes Speaking homologadas. A abertura padrão é Listening 02.

Os arquivos Idle, Listening e Speaking foram recuperados do acervo homologado e divididos em partes binárias exclusivamente para transferência. O navegador concatena os bytes e verifica SHA-256 antes de decodificar. Não há transcodificação. SHA-256 originais:

- listening_01.webp: `86601fae0db80bea8d60a0f3a37440e7f3fce27e7ad32acca4258511da0380fc`
- listening_02.webp: `743dff60eedcbdd2010399338a34527b99e56e1c8bdb162d0f8cfac559c05512`
- listening_03.webp: `8e078aaffd20269e8505adc7d88776cb9781c9a2ef2720cefe84a33a569bd4c2`

## Speaking — versões homologadas

- speaking_01: fala frontal acolhedora (V03); SHA-256 `68889e49831183a9d84a10608d1927c85b1094dd6371407090b885fc3c04dfaf`.
- speaking_02: fala explicativa (V02); SHA-256 `13d69746241ffb9e08a46b194e85171ed65359e185e065af6898fb5e2b44a6bf`.
- speaking_03: fala enfática afirmativa (V02); SHA-256 `854549330d7fb15c9e74c8f222867c32851b37966183c6ddd00c6e12dab14ab8`.

## Reprodução
O player lê RIFF/ANMF lossless VP8L no modo no-blend, incluindo o descarte do retângulo do subquadro anterior quando solicitado no WebP. Decodifica os subquadros pelo navegador e compõe no canvas transparente, respeitando os tempos originais (Listening 83/84 ms; Speaking e Idle 80/80/90 ms). A troca no fim do ciclo usa os 24 frames e duração de 2 s; a opção imediata interrompe o ciclo. O sorteio é sem reposição em blocos de três, evitando repetição imediata. A rotação automática de estados é opcional. A frequência visual depende da capacidade do navegador, sem garantia de frame a frame em caso de travamento.

## Idle — versões homologadas

- idle_01: repouso sereno, uma piscada (V02); SHA-256 `b851f00c9a57dfe18006ebdd37e1dd3be791a3e4d33157fed52e344f955eeea8`.
- idle_02: repouso espontâneo, piscada completa e parcial (V02); SHA-256 `d05f10bd61e19d375447876286ee0217dada386695bf7f9621a6815a221c445b`.
- idle_03: repouso sustentado, sem piscada (V02); SHA-256 `c86bdb3a145ddfc054e0e4cc5fea7e144e719077e88d5e8ca0232d6775948b42`.

## Escopo
Demonstração estática dos três estados e nove variações homologadas. Versões Idle V02 atualizadas sem recompressão; Listening e Speaking e os controles existentes preservados. Os antigos arquivos Idle não são carregados pelo manifesto atual. A página não usa dependências externas. A integridade é verificada antes de habilitar os controles.
