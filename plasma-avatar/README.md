# Plasma Avatar Engine (PAE) — componente oficial

Arte Fluid Swirl homologada por Carlos em 11/12/2026. Refatoração estrutural, sem alteração nos shaders GLSL aprovados. Uma única implementação, sem bibliotecas, vídeos, backend ou LLM em execução.

- [Avatar puro](https://carlosrosset.com.br/samples/plasma-avatar/)
- [Studio de configuração](https://carlosrosset.com.br/samples/plasma-avatar/config.html)

## Arquitetura

| Arquivo | Responsabilidade |
|---|---|
| index.html | Avatar isolado, transparente, responsivo e incorporável |
| config.html | Studio, preview, ajustes por estado, importação/exportação JSON, métricas |
| plasma-avatar.js | Engine WebGL, shaders, estados, ações, validação, ciclo de vida |
| plasma-avatar.json | Fonte canônica: seis estados completos, render, transições e áudio |
| README.md | Contrato de integração |

Os dois HTMLs consomem o mesmo módulo ES e JSON. Não duplicar shaders. O código anterior permanece no histórico Git.

## Uso

Hospedar os cinco arquivos juntos em HTTP(S). Não abrir via file://, porque módulos e fetch podem ser bloqueados. Exemplo local: python3 -m http.server 8080, na pasta pai; abrir /plasma-avatar/ ou /plasma-avatar/config.html.

### HTML isolado

```html
<iframe id="orb" src="./plasma-avatar/?state=idle"
  title="Avatar" style="width:240px;height:240px;border:0;background:transparent">
</iframe>
```

O iframe não tem menu, fundo ou cabeçalho. O canvas se mantém quadrado. O fundo do hospedeiro deve permitir a transparência.

### JavaScript nativo (mesma origem ou arquivos copiados para o projeto)

```html
<div id="orb" style="width:240px;height:240px"></div>
<script type="module">
import { PlasmaAvatar } from './plasma-avatar/plasma-avatar.js';
const avatar = new PlasmaAvatar('#orb');
await avatar.init();
avatar.setState('speaking');
avatar.setAudioLevel(0.65);
</script>
```

### Controle por iframe

A página aceita mensagens somente do parent e de uma origem exata. Por padrão, a origem deve ser a mesma do iframe. Para integração entre origens, informe no src o parâmetro parentOrigin com a origem completa do hospedeiro (URL-encoded, sem barra final). O consumidor deve verificar event.origin e event.source. Aguarde plasma-avatar:ready antes de enviar comandos.

```js
const frame = document.querySelector('#orb');
const origin = new URL(frame.src, location.href).origin;
window.addEventListener('message', e => {
  if (e.origin !== origin || e.source !== frame.contentWindow) return;
  if (e.data?.type === 'plasma-avatar:ready') {
    frame.contentWindow.postMessage({
      type: 'plasma-avatar:command', id: '1',
      action: 'setState', value: 'listening'
    }, origin);
  }
});
```

Ações permitidas: setState, setParameters, setAudioLevel, pause, resume, reset, getState, getParameters, getMetrics. Resposta plasma-avatar:result com id, ok e result ou error. A API direta também fica em window.plasmaAvatar na página do iframe. Não utilizar origem wildcard para comandos.

## API JS

| Método | Contrato |
|---|---|
| new PlasmaAvatar(target) | Canvas existente, seletor ou contêiner |
| init(config?) / loadConfig(source?) | Assíncrono: JSON padrão, URL ou objeto validado |
| applyConfig(object) | Síncrono: valida e aplica configuração, preservando fase |
| setState(state) | idle, listening, thinking, speaking, error, offline (case-insensitive) |
| getState() | Estado atual |
| setParameters(object, {persist:false}?) | Ajustes temporários ou persistentes no preset em memória |
| getParameters() | Cópia dos parâmetros alvo |
| exportConfig() | Cópia integral do JSON em memória |
| setAudioLevel(0..1) | Envelope de áudio externo, efeito apenas em speaking |
| pause() / resume() | Suspender fase/RAF e retomar; ajustes pausados redesenham |
| reset() | Retorna ao preset carregado do estado atual |
| getMetrics() | FPS estimado por RAF, resolução, fase, pausa, fator adaptativo |
| destroy() | Cancela RAF, libera recursos e listeners |

Eventos: statechange, parameterschange, metrics (aproximadamente a cada segundo), error. Todos são CustomEvent. A engine suspende em aba oculta e tenta reconstruir o contexto WebGL restaurado. Não há captura de microfone nem integração LiveKit embutida: o consumidor envia estado e envelope RMS normalizado. Sem telemetria externa.

## Configuração e Studio

O JSON schemaVersion 1.0.0 contém initialState, render, transition, audio e os seis objetos states. Cada estado contém os 18 parâmetros completos. O módulo exporta FIELDS e STATE_LABELS para o Studio. Importação rejeita chaves de parâmetros desconhecidas, valores não numéricos ou fora dos limites, estados incompletos e versão de schema incompatível.

O Studio edita cada estado independentemente. Importa, baixa ou copia o JSON integral, ajusta estado inicial, resolução, DPR, adaptação, transição e ganhos de áudio. Restaurar estado/tudo usa o JSON oficial carregado no início. Alterações são locais até publicação manual do JSON; nenhum acesso de escrita ao GitHub é necessário no browser.

### Dicionário de parâmetros

| Chave | Unidade | Limite | Passo | Finalidade |
|---|---|---|---|---|
| rate | × | 0.1–2.5 | 0.05 | Velocidade |
| hue | ° | -180–180 | 1 | Matiz |
| sat | % | 0–200 | 1 | Saturação |
| bright | % | 10–180 | 1 | Luminosidade |
| glow | % | 0–100 | 1 | Halo |
| scale | % | 85–110 | 1 | Escala |
| radius | % | 30–49 | 0.5 | Raio do halo |
| feather | % | 0.5–10 | 0.5 | Suavidade da borda |
| depth | % | 20–160 | 5 | Densidade volumétrica |
| filament | % | 0–160 | 5 | Microfilamentos |
| glass | % | 0–160 | 5 | Vidro e iridescência |
| quality | amostras | 12–36 | 4 | Amostras em profundidade |
| smoke | % | 0–100 | 1 | Fumaça volumétrica |
| swirl | % | 0–100 | 1 | Redemoinhos |
| turb | % | 0–100 | 1 | Turbulência |
| wave | % | 0–100 | 1 | Ondas e marés |
| vortex | % | 0–100 | 1 | Vórtices |
| converge | % | 0–100 | 1 | Convergência |

Defaults idênticos ao código homologado: resolução 560, DPR máximo 1.25, 20 amostras, constante de transição 120 ms. Qualidade adaptativa opcional (desligada por padrão), reduz resolução quando FPS estimado fica abaixo do alvo. O controle radius modifica principalmente o halo.

## Temporalidade e óptica

Shader original: integração volumétrica front-to-back, ruído 3D, vórtices contra-rotativos, ondas periódicas, filamentos, refração aproximada, Fresnel, iridescência e halo RGBA. Não é um solucionador Navier–Stokes. O interior é predominantemente opaco; o exterior tem alpha nativo. O ciclo nominal é 8 s em rate=1; o dt é limitado a 50 ms, portanto FPS baixo pode desacelerar o tempo visual. As transições interpolam parâmetros sem reiniciar a fase. O áudio acrescenta pulsação de escala, halo e brilho apenas no estado speaking.

## Homologação e manutenção

Identidade artística aprovada antes da refatoração. Vertex e fragment shader extraídos sem alteração de conteúdo. Presets e parâmetros originais mantidos; edição independente por estado e envelope de áudio são novas funções. Métricas RAF não são benchmark de GPU. A qualidade adaptativa pode alterar nitidez, mas está desativada por padrão. Testar equivalência de pixels em fase fixa, alpha, FPS em Android/iOS/desktop, troca de estados, importação inválida, ciclo de vida e integração cross-origin antes de produção. Não foi declarada licença específica. Não reintroduzir versões de arte ou dependências sem aprovação.
