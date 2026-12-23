# Corujinha PGM — bancada estática v1.1

## Execução
Abrir index.html via HTTPS (GitHub Pages) ou servidor localhost. Sem backend, áudio, LiveKit ou IA em tempo real. Nove animações: seis anteriores (Idle e Speaking) preservadas e três novas variantes Listening homologadas. A abertura padrão é Listening 02.

Os arquivos Listening foram recuperados do acervo homologado e divididos em partes binárias exclusivamente para transferência. O navegador concatena os bytes e verifica SHA-256 antes de decodificar. Não há transcodificação. SHA-256 originais:

- listening_01.webp: `86601fae0db80bea8d60a0f3a37440e7f3fce27e7ad32acca4258511da0380fc`
- listening_02.webp: `743dff60eedcbdd2010399338a34527b99e56e1c8bdb162d0f8cfac559c05512`
- listening_03.webp: `8e078aaffd20269e8505adc7d88776cb9781c9a2ef2720cefe84a33a569bd4c2`

## Reprodução
O player lê RIFF/ANMF lossless VP8L no modo no-blend, incluindo o descarte do retângulo do subquadro anterior quando solicitado no WebP. Decodifica os subquadros pelo navegador e compõe no canvas transparente, respeitando os tempos originais 83/84 ms. A troca no fim do ciclo usa os 24 frames e duração de 2 s; a opção imediata interrompe o ciclo. O sorteio é sem reposição em blocos de três, evitando repetição imediata. A rotação automática de estados é opcional. A frequência visual depende da capacidade do navegador, sem garantia de frame a frame em caso de travamento.

## Escopo
Demonstração visual de Listening (atual), Idle e Speaking (anteriores, sem nova homologação). Nenhum arquivo do acervo Drive foi modificado. A página não usa dependências externas. A integridade é verificada antes de habilitar os controles.

