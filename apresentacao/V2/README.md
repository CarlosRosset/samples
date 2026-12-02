# POC de apresentação interativa — V2 (V02)

**Data:** 01/12/2026 · **Estado:** referência funcional preservada; quatro estados visuais comprovados no dispositivo do titular.

## Objetivo

Explorar uma apresentação mobile first com assistente virtual presente e adaptativo: em retrato, conteúdo com 100% da largura e avatar flutuante de 56 × 56 px CSS; em paisagem, conteúdo com 75% e painel do assistente com 25%. A V2 acrescenta tela cheia por iniciativa do usuário, independentemente da orientação, reaproveitando o conceito da Fullscreen API utilizado no Totem da PGM.

## Referências estáveis

- [Cópia executável da V2](index.html), preservada sem alterações em relação ao código testado.
- [Commit original da implementação](https://github.com/CarlosRosset/samples/commit/dd4fcace8e6043aafeee0e04b3114e56a3ba26cd).
- [Página congelada V2](https://carlosrosset.com.br/samples/apresentacao/V2/).
- A página principal `apresentacao/index.html` permanece livre para evolução. O parâmetro `?v=02` não constitui um snapshot.

## Evidências e medidas

Quatro capturas reais fornecidas pelo titular em 01/12/2026. Valores em pixels CSS, arredondados conforme o cartão de diagnóstico.

| Estado | Viewport / área visível | Área de apresentação | Assistente |
|---|---|---|---|
| Retrato normal | 384 × 728,89 | 384 × 728,89 | FAB 56 × 56 |
| Paisagem normal | 785,07 × 303,64 | 588,8 × 303,64 | 196,27 × 303,64 |
| Paisagem tela cheia | 856,18 × 384 | 642,13 × 384 | 214,04 × 384 |
| Retrato tela cheia | 384 × 856,18 | 384 × 856,18 | FAB 56 × 56 |

### Ganho de superfície disponível

Fórmula: (área em tela cheia / área normal − 1) × 100.

- Retrato: **+17,46%**; ganho de 127,29 px CSS em altura.
- Paisagem: **+37,92%**; ganho de 71,11 px CSS em largura e 80,36 px CSS em altura.
- As medidas são referências observadas, não valores fixos para outros dispositivos.

### Catálogo das capturas

Os nomes de destino abaixo correspondem aos arquivos originais enviados. A transferência binária ao GitHub não está comprovada nesta etapa; as quatro imagens originais foram reunidas em um pacote separado para completar a pasta `evidencias/`.

| Arquivo de origem | Destino em evidencias/ | Estado |
|---|---|---|
| 1000087732.jpg | retrato-normal.jpg | Retrato normal |
| 1000087734.jpg | paisagem-normal.jpg | Paisagem normal |
| 1000087730.jpg | paisagem-tela-cheia.jpg | Paisagem tela cheia |
| 1000087728.jpg | retrato-tela-cheia.jpg | Retrato tela cheia |

## Homologação e aprendizado

- Comprovados visualmente: os quatro estados; ícones distintos de maximizar e minimizar; atualização das medidas e indicador normal/tela cheia; proporção 75/25 em paisagem e 100% com FAB em retrato.
- Em paisagem normal, o cartão de diagnóstico ocupa grande parte da altura disponível e sobrepõe parcialmente o título. É uma ferramenta temporária de desenvolvimento; reconsiderar seu posicionamento e tamanho na próxima versão.
- A tela cheia amplia significativamente a área de trabalho, especialmente em paisagem.
- A captura isolada não comprova toda a sequência de transições, a saída por ESC, o tratamento de erros ou a compatibilidade em outros navegadores. Esses casos permanecem pendentes de teste específico.
- O avatar ainda é um marcador visual, não um assistente conversacional conectado.
- Não fixar dimensões observadas; manter layout responsivo, áreas seguras e atualização por eventos.

## Trechos de código

A divisão de layout em paisagem permanece em CSS:

```css
@media (orientation:landscape){
 #app{grid-template-columns:minmax(0,3fr) minmax(0,1fr)}
 #presentation{padding-right:12px}
 #avatar-panel{display:grid}
 #fab,#avatar-popover{display:none!important}
}
```

A V2 utiliza a raiz do documento para incluir todo o layout e o FAB na tela cheia:

```js
const requestFull=root.requestFullscreen||root.webkitRequestFullscreen;
const exitFull=document.exitFullscreen||document.webkitExitFullscreen;
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
```

A alternância ocorre após clique do usuário e a interface é sincronizada por eventos:

```js
document.addEventListener('fullscreenchange',onFullscreenChange);
document.addEventListener('webkitfullscreenchange',onFullscreenChange);
```

Consultar o snapshot integral para o tratamento de falhas, estado pendente, acessibilidade e atualização das medidas.

## Convenção evolutiva proposta

Cada marco homologado deve ter sua própria pasta (V2, V3, ...), código executável congelado, README, capturas de evidência e limitações conhecidas. Trabalhar na página principal; arquivar a próxima versão somente após validação, sem sobrescrever os marcos anteriores. Os commits do Git complementam, mas não substituem, o snapshot executável. A V3 ainda não foi iniciada.
