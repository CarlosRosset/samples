# UniPocketAI — Pitch audiovisual estático
POC v1.1.0 — UX Immersive · 12/12/2026. Versão oficial do player, experiência visual aprovada pelo titular Carlos Rosset em teste de uso. HTML, CSS e JavaScript nativos. 16 slides oficiais em PNG/TXT/MP3, voz Davi, sem backend, TTS ou LLM em tempo de execução. A mídia foi copiada do lote canônico aprovado estruturalmente no Drive; homologação auditiva é do titular.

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

## Registro de versão e homologação

### v1.1.0 — UX Immersive (12/12/2026)
- Aprovação expressa de Carlos Rosset após teste de uso: "Ficou bom pode odicializar" (17:01, America/Maceio). Escopo: experiência visual da interface revisada. Não equivale a homologação integral de todos os dispositivos, narrações ou da POC computacional UniPocketAI.
- Conteúdo prioritário em tela cheia: slide ocupa a área máxima disponível sem recorte ou deformação; controles sobrepostos não redimensionam a imagem.
- Controles compactos, ocultação automática após 3 segundos de reprodução inativa na interface, reaparecimento por toque ou movimento do mouse, permanência quando pausado; roteiro em painel sobreposto; adaptação retrato/paisagem.
- CSS/JS versionados em `1.1.0`. Nenhuma alteração nos 48 arquivos de mídia, manifesto ou lógica de avanço por término real do áudio.
- Código aprovado: `406ee7019678a920b63ef5614f446cf9e64fb19e` (branch `gh-pages`).
- Referência anterior v1.0: `b410ec5b581b85ce99cda73f00c876bda5150b57` (recuperável no Git).
- Próximas evoluções não incluídas: legendas sincronizadas WebVTT e destaque temporal; testes completos de compatibilidade e homologação auditiva individual permanecem sem evidência nesta aprovação.
