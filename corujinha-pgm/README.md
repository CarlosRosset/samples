# Corujinha PGM — bancada estática v1.0

## Execução
Abrir index.html via HTTPS (GitHub Pages) ou servidor localhost. Sem backend, áudio, LiveKit ou IA em tempo real. Os seis WebPs são cópias dos arquivos homologados do Google Drive. As três animações Speaking estão em duas partes binárias exclusivamente por limite de transferência do conector; o navegador concatena os bytes e verifica SHA-256 antes de decodificar. Não há transcodificação. Os Idles estão como WebP íntegros.

## Reprodução
O player lê os chunks RIFF/ANMF lossless VP8L (modo no-blend dos seis arquivos atuais), decodifica os subquadros pelo navegador e compõe no canvas transparente, respeitando os tempos originais 83/84 ms. A troca no fim do ciclo usa os 24 frames e duração de 2 s; a opção imediata interrompe o ciclo. O sorteio é sem reposição em blocos de três, evitando repetição imediata. A rotação automática de estados é opcional. A frequência visual depende da capacidade de renderização do navegador; não há promessa de frame a frame em caso de travamento do dispositivo.

## Escopo
Somente demonstração visual de Idle e Speaking, sem TTS ou controle real do microfone. Nenhum arquivo do acervo Drive foi modificado. A página não usa dependências externas. A integridade é verificada antes de habilitar os controles.
