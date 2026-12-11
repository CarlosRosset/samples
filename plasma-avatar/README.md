# Plasma Avatar Engine (PAE)

Motor visual procedural de avatar conversacional, desenvolvido em colaboração entre Carlos Rosset e Aurora. Versão visual final aprovada em 11/12/2026 (Fluid Swirl).

- [Demonstração oficial](https://carlosrosset.com.br/samples/plasma-avatar/?v=final-20261211)
- [Implementação canônica](./index.html)
- [Histórico de commits](https://github.com/CarlosRosset/samples/commits/gh-pages/plasma-avatar/)

## 1. Escopo e estado atual

A implementação vencedora é exclusivamente procedural: HTML, CSS, JavaScript e WebGL 1 / GLSL ES 1.00. Não necessita de imagens, vídeos, texturas externas, bibliotecas, backend, API de IA, chaves ou instalação de pacotes. A cena é renderizada na GPU do navegador.

A aparência e a parametrização foram aprovadas por Carlos. A aprovação visual não constitui certificação de desempenho, compatibilidade entre navegadores, precisão de loop medida ou prontidão como SDK. A implementação atual é uma bancada autônoma, não um módulo com API pública.

A geração anterior de vídeos foi abandonada. Não reintroduzir vídeos, nem recriar páginas de versões antigas. O histórico continua no Git.

## 2. Execução

Abra a demonstração oficial em navegador com WebGL habilitado. Para executar localmente, a partir do diretório que contém a pasta plasma-avatar:

```sh
python3 -m http.server 8080
```

Abra http://localhost:8080/plasma-avatar/. Não há processo de build.

Selecione um estado, ajuste os controles, teste a composição em fundo preto, branco, azul ou quadriculado (representação do alpha), pause/retome e use **Copiar parâmetros JSON** para registrar a configuração. Restaurar estado volta ao preset e aos valores compartilhados originais.

A cópia para a área de transferência depende de suporte e permissões do navegador; se falhar, o JSON é mostrado na interface.

## 3. Arquitetura

```mermaid
flowchart TD
    A[Presets e controles] --> B[Valores alvo]
    B --> C[Interpolação exponencial]
    C --> D[Uniforms GLSL e fase temporal]
    D --> E[Campo de fluxo e emissão volumétrica]
    E --> F[Casca óptica, cor e halo]
    F --> G[Canvas RGBA WebGL]
```

O renderizador usa um quadrilátero de tela inteira e fragment shader. O volume interno é uma integração front-to-back de emissão e absorção ao longo de raios que atravessam uma esfera analítica. Inclui duas fitas principais, microfilamentos, ruído volumétrico multiescala, vórtices contra-rotativos, torções, ondas, convergência, Fresnel, reflexos e iridescência.

É uma aproximação visual de fluidos, não uma solução das equações de Navier–Stokes, nem uma simulação física de refração do ambiente real.

## 4. Contrato visual a preservar

- Orbe centralizado, composição quadrada 1:1, diâmetro nominal de 80% da área útil com escala 100%.
- Casca óptica, correntes orgânicas, fumaça interna, paleta iridescente ciano/azul/violeta/magenta/dourado e cavidades escuras.
- Um único motor visual com alterações por parâmetros, sem troca de vídeo.
- Fundo externo transparente via canvas RGBA; o quadriculado é somente um fundo CSS de teste. O núcleo da esfera é predominantemente opaco; não há reconstrução de vidro fisicamente transmissivo.
- Não alterar a arte aprovada sem revisão visual de Carlos.

## 5. Estados e parâmetros reais

Valores iniciais dos presets da implementação canônica:

| Estado | rate | hue (°) | sat (%) | bright (%) | glow (%) | scale (%) |
|---|---:|---:|---:|---:|---:|---:|
| Repouso | 1.00 | 0 | 100 | 100 | 25 | 100 |
| Escutando | 1.20 | 35 | 125 | 115 | 40 | 102 |
| Raciocinando | 1.60 | 100 | 135 | 110 | 50 | 103 |
| Falando | 1.35 | -35 | 145 | 125 | 60 | 105 |
| Falha | 0.65 | -85 | 75 | 65 | 15 | 98 |
| Desconectado | 0.25 | 0 | 30 | 30 | 4 | 97 |

| Estado | smoke | swirl | turb | wave | vortex | converge |
|---|---:|---:|---:|---:|---:|---:|
| Repouso | 75 | 48 | 42 | 36 | 38 | 22 |
| Escutando | 82 | 56 | 48 | 42 | 44 | 52 |
| Raciocinando | 84 | 74 | 65 | 54 | 72 | 58 |
| Falando | 80 | 66 | 56 | 70 | 52 | 35 |
| Falha | 68 | 40 | 62 | 22 | 28 | 18 |
| Desconectado | 38 | 18 | 12 | 10 | 8 | 8 |

Os seis campos de fluido são percentuais. Os demais controles compartilhados permanecem com o valor ajustado ao trocar de estado; Restaurar estado os reinicializa.

### Dicionário dos 18 parâmetros

| Chave JSON | Unidade | Mín.–máx. | Passo | Efeito |
|---|---|---|---|---|
| rate | multiplicador | 0.10–2.50 | 0.05 | Velocidade da fase |
| hue | graus | -180–180 | 1 | Rotação RGB em torno do eixo neutro |
| sat | % | 0–200 | 1 | Saturação |
| bright | % | 10–180 | 1 | Luminosidade |
| glow | % | 0–100 | 1 | Halo externo |
| scale | % | 85–110 | 1 | Escala |
| radius | % | 30–49 | 0.5 | Raio de referência do halo |
| feather | % | 0.5–10 | 0.5 | Suavização de início do halo |
| depth | % | 20–160 | 5 | Densidade/absorção volumétrica |
| filament | % | 0–160 | 5 | Intensidade de microfilamentos |
| glass | % | 0–160 | 5 | Reflexos e casca óptica |
| quality | amostras | 12–36 | 4 | Amostras por raio |
| smoke | % | 0–100 | 1 | Fumaça interna |
| swirl | % | 0–100 | 1 | Torção dos fluxos |
| turb | % | 0–100 | 1 | Turbulência analítica |
| wave | % | 0–100 | 1 | Ondas e marés |
| vortex | % | 0–100 | 1 | Vórtices locais |
| converge | % | 0–100 | 1 | Compressão/convergência |

Defaults compartilhados: radius=42.5, feather=3, depth=100, filament=100, glass=100, quality=20.

Exemplo de JSON exportado no repouso:

```json
{
  "state": "Repouso",
  "rate": 1,
  "hue": 0,
  "sat": 100,
  "bright": 100,
  "glow": 25,
  "scale": 100,
  "radius": 42.5,
  "feather": 3,
  "depth": 100,
  "filament": 100,
  "glass": 100,
  "quality": 20,
  "smoke": 75,
  "swirl": 48,
  "turb": 42,
  "wave": 36,
  "vortex": 38,
  "converge": 22
}
```

A exportação existe; importação persistente de JSON e API de configuração externa ainda não existem.

## 6. Temporalidade e transparência

A fase é acumulada por frame: phase = (phase + dt * rate * PI/4) mod 2PI. A rate=1, o ciclo nominal é de 8 segundos de tempo acumulado. As funções de tempo do shader usam seno/cosseno com frequências inteiras, permitindo periodicidade matemática a parâmetros fixos. A fase não reinicia nas trocas de estado.

A interpolação dos valores usa 1-exp(-dt/0.12), equivalente a aproximadamente 360 ms para percorrer 95% de uma transição em condições regulares. O dt é limitado a 50 ms; em baixa taxa de quadros o tempo de animação pode ficar mais lento que o relógio real. O número de amostras é arredondado no shader.

O contexto WebGL utiliza alpha=true e premultipliedAlpha=false. O shader calcula RGB e alpha da esfera e do halo. A propriedade radius controla principalmente o halo, não o raio geométrico da esfera. A composição final requer que o elemento hospedeiro também tenha fundo transparente.

Não foram executadas medições de igualdade entre frames de fase 0 e 2PI, nem testes perceptuais sistemáticos de ciclos nesta revisão documental.

## 7. Integração atual e futura

A página pode ser executada autonomamente ou embutida como demonstração completa:

```html
<iframe
  src="https://carlosrosset.com.br/samples/plasma-avatar/"
  title="Laboratório Plasma Avatar Engine"
  style="width:100%;height:700px;border:0"
  loading="lazy">
</iframe>
```

Esse iframe inclui o laboratório inteiro (controles e fundo); não é a incorporação isolada e transparente do avatar. A página não possui protocolo postMessage nem API pública de estado. Não acessar variáveis internas ou DOM do iframe como contrato de produção.

### Proposta de interface reutilizável (a implementar)

```js
// Exemplo de contrato futuro, não executável na versão atual.
const avatar = createPlasmaAvatar({ canvas, quality: 'auto' });
avatar.setState('LISTENING');
avatar.setParameters({ smoke: 80, vortex: 45 });
avatar.setAudioLevel(0.35); // envelope normalizado de 0 a 1
avatar.pause();
avatar.resume();
avatar.dispose();
```

Extrair o motor, os shaders e os presets sem duplicar implementações; manter o index.html como bancada consumidora do mesmo motor. Uma API JS ou Web Component permitirá montagem em qualquer contêiner, inclusive 1/4 da apresentação em paisagem e avatar flutuante em retrato. A extração deve preservar o visual e usar testes de regressão antes de substituir o código canônico.

Para LiveKit, mapear estados do agente e da conexão para IDLE, LISTENING, THINKING, SPEAKING, ERROR e OFFLINE. Calcular envelope de áudio (RMS/normalização e suavização) para pulsação ao falar. A integração deve respeitar o estado real do agente, não inferir fala apenas de qualquer áudio. A ligação ao SDK e a reatividade sonora ainda não estão implementadas.

## 8. Performance e compatibilidade

A renderização é GPU-bound. O canvas interno é limitado a 560×560 pixels, DPR efetivo até 1.25, com 20 amostras por padrão e opção de 12–36. A proporção do canvas de renderização é quadrada. A dimensão CSS deve ser testada especialmente em telas baixas/paisagem para evitar distorção.

O custo de ray marching cresce aproximadamente com pixels × amostras, acrescido do custo do ruído e dos campos de fluxo. Não há benchmark comprovando FPS, uso de energia ou consumo de memória. Não confundir o baixo tamanho do código com baixo custo de renderização.

Melhorias prioritárias: resolução adaptativa com histerese, medição de frame time, redução automática de amostras quando necessário, tratamento de webglcontextlost/restored, suspensão ao ficar fora da tela/aba oculta, fallback estático e suporte a prefers-reduced-motion. Atualmente o botão Pausar interrompe a fase, mas não cancela requestAnimationFrame; a GPU pode continuar trabalhando.

## 9. Critérios de aceitação para integração

| Verificação | Meta sugerida | Situação |
|---|---|---|
| Arte e parametrização | Preservar aparência vencedora | Aprovadas por Carlos |
| Fonte única | Uma implementação publicada | Verificada no Git |
| Alpha | Composição sem retângulo em fundos diversos | Validar em navegador |
| Periodicidade | Comparar fase 0 e 2PI, e três ciclos visuais | Pendente |
| Estados | Seis presets e troca sem reiniciar fase | Implementado; teste automatizado pendente |
| Performance | >=30 FPS sustentados no dispositivo-alvo; 60 quando viável | Não medida |
| Compatibilidade | Android Chrome, iOS Safari e desktop | Não homologada nesta revisão |
| Ciclo de vida | Liberar GPU, listeners e animação ao desmontar | Pendente |
| LiveKit | Eventos reais e envelope de áudio | Pendente |

## 10. Manutenção

A versão vencedora está no endereço único plasma-avatar/index.html. O README é documentação e não uma segunda versão do avatar. Não publicar novas cópias da bancada. Mudanças internas devem preservar a identidade visual e ser versionadas no Git, com evidências e aprovação quando afetarem a arte.

Não há licença específica declarada neste diretório. Não presumir permissão de redistribuição ou uso por terceiros somente por o repositório ser público.

Revisão documental: 11/12/2026. Base: leitura direta do index.html consolidado (blob 5acecf35c386e1e3f4fb71041edef96ac2e9f2a7). Nenhuma mudança de renderização nesta revisão.
