# UniPocketAI — Pitch audiovisual estático
POC v1 · 12/12/2026. HTML, CSS e JavaScript nativos. 16 slides oficiais em PNG/TXT/MP3, voz Davi, sem backend, TTS ou LLM em tempo de execução. A mídia foi copiada do lote canônico aprovado estruturalmente no Drive; homologação auditiva é do titular.

## Uso
- Reprodução automática: inicia a narração atual por gesto do usuário; evento `ended` avança para o próximo slide. Termina no slide 16, sem repetição automática.
- Manual: não avança ao terminar a narração. Anterior/próximo e seletor funcionam nos dois modos; se estava tocando, a narração muda junto; se pausado, permanece pausado.
- Pausar/continuar, barra de posição, velocidade, tela cheia, roteiro integral e link por `?slide=6`.
- Teclas ←/→ e espaço fora dos controles.
- A barra usa a duração do áudio do navegador; progresso geral é estimado com as durações do manifesto.
- A reprodução inicial depende de um gesto explícito, conforme política do navegador. Falhas de mídia não pulam o slide.
- Roteiro integral opcional não é legenda sincronizada. Evolução: WebVTT com timestamps aferidos por alinhamento STT; CC, busca e navegação por trecho.
- GitHub Pages serve arquivos públicos; não inclui metadados internos do gateway, credenciais ou Drive. Não promete reprodução offline sem cópia local/cache; para uso local, servir por HTTP, por exemplo `python3 -m http.server 8080`.
## Estrutura
index.html, style.css, player.js, manifest.json e slides/ (48 arquivos). Manifesto público minimizado, não altera o manifesto canônico do Drive. Sem dependências externas.
