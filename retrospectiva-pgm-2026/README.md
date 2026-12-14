# Retrospectiva 2026 — Centro de Estudos da PGM Maceió

## v0.1.0 — prévia visual (14/12/2026)
Sete PNGs originais do Drive, preservados byte a byte. Player adaptado do UniPocketAI v1.1.0 UX Immersive, versão visual aprovada em 12/12/2026. Referência: `unipocketai/`, commit de aprovação `406ee7019678a920b63ef5614f446cf9e64fb19e`.

Cada unidade usa o mesmo nome-base para PNG, TXT e MP3 em slides/. Nesta fase somente os PNG existem. O manifesto registra os caminhos previstos e flags roteiroPronto/audioPronto=false. A duração é zero enquanto não há áudio. Navegação manual, seletor, tela cheia opcional, roteiro pendente e teclado disponíveis. Reprodução e controles de áudio são desativados até existir mídia correspondente; automático é habilitado quando todos os sete áudios estiverem prontos. Depois de gerar os TXT/MP3, atualizar as flags, durações reais e texto da introdução. Nenhum áudio artificial ou roteiro de preenchimento foi criado.

A paleta é provisória; a integração ao portal autenticado e a conformidade com o design system ficam para etapa posterior, após homologação. Sem backend, dependências externas, LiveKit, LLM ou TTS em execução. GitHub Pages é público: somente as imagens institucionais selecionadas e os arquivos do player foram incluídos, não documentos internos.

## Verificação
Acesso por HTTP, incluindo ?slide=4, navegação manual, fullscreen, rotação e painel de roteiro. Após integração audiovisual, testar ended, pausa/retomada, saltos e erros de mídia. Não publicar no portal institucional antes da homologação.

## v0.2.0 — apresentação audiovisual para homologação (14/12/2026)
Sete MP3 originais, voz Flávia (Dany), 24 kHz mono, 64 kbps, sem recodificação. Roteiros e imagens preservados. SHA-256 e decodificação integral conferidos por Aurora; os blobs Git correspondem aos binários auditados. Duração total medida: 639,84 s. Reprodução automática e manual disponíveis após carregamento do manifesto. Homologação auditiva e teste real no domínio ainda pendentes. A abertura do slide 01 corresponde à revisão congelada bd55241, não à proposta ampliada posterior. Evidências internas permanecem no Drive.
