# Guia de personalização do casamento

A Etapa 2 prepara os campos para os dados reais do casal. Edite `assets/scripts/config.js` e adicione suas mídias nas pastas indicadas. O visual da Etapa 1 e as integrações existentes foram mantidos.

## Como preencher

1. Faça uma cópia de `config.js` antes de editar.
2. Substitua os campos entre colchetes pelos dados reais. Campos opcionais podem continuar vazios.
3. Mantenha aspas, vírgulas, colchetes e chaves. Use texto simples, sem tags HTML.
4. Para parágrafos, use `\n\n` dentro do texto; uma quebra simples usa `\n`.
5. Adicione os arquivos e informe seus caminhos a partir da raiz do site, começando por `assets/`.
6. Execute `python server.py`, abra `http://localhost:8080` e atualize a página após salvar.
7. Confira os textos e os cortes das imagens em celular e computador antes de compartilhar.

Os nomes das propriedades anteriores foram preservados. Não é necessário procurar conteúdo pessoal no HTML. Os textos de espera do HTML são fallbacks; quem personaliza o site deve editar a configuração.

## Onde editar cada informação

| Informação | Campo em `config.js` |
| --- | --- |
| Nomes e iniciais | `bride`, `groom`, `monogram` |
| Data e hora da cerimônia | `dateISO`, com fuso; `timeZone` controla a apresentação |
| Frase inicial, versículo e referência | `welcome`, `verse`, `verseReference` |
| Mensagem final e mensagem após a data | `closing`, `afterEvent` |
| História e descrição do pedido | `story`, `proposalDescription` |
| Fotos da abertura, história, antiga e encerramento | `photos.hero`, `photos.story`, `photos.old`, `photos.closing` |
| Foto Polaroid do convite | `photos.invitation` |
| Arte ou fotografia do local | `photos.venue` |
| Galeria de fotos antigas e pré-wedding | `gallery`, com uma legenda por item |
| Vídeo, capa e legendas | `videoAvailable`, `videoSrc`, `videoPoster`, `videoCaptions`, `videoCaptionsLanguage` |
| Cerimônia e chegada dos convidados | `venue.name`, `venue.address`, `venue.guestArrival`, `venue.mapUrl`, `venue.notes` |
| Recepção em outro local | `reception.name`, `address`, `startTime`, `mapUrl`, `notes` |
| Programação do evento | `schedule`, uma lista de atividades |
| Dress code dos convidados | `guestDressCode` |
| Texto e instruções do convite | `invitation.text`, `invitation.closedHint`, `invitation.openedHint` |
| Mensagem, roupa, paleta e chegada dos padrinhos | `party` |
| Prazo de confirmação | `rsvpDeadline` |
| Instruções e mensagens do formulário | `rsvp.instructions`, `rsvp.formIntro`, `rsvp.labels`, `rsvp.placeholders`, `rsvp.messages` |
| Limite global de acompanhantes na interface | `rsvp.maxCompanions`, inteiro de 0 a 6 |
| Presentes e contribuições simbólicas | `gifts`, `symbolicGifts` |
| Chave Pix e recebedor | `pix.key`, `pix.recipient` |
| Títulos, botões, menus e textos de apoio | `copy`, dividido por seção |

## Data e horários

`dateISO` é a fonte única da data e do horário da cerimônia. Ele alimenta os nomes de data e hora exibidos, o convite, o contador e o arquivo de calendário `.ics`.

Exemplo de formato, sem representar a data real do casal:

```js
dateISO: '2027-10-16T16:00:00-03:00',
timeZone: 'America/Sao_Paulo',
```

Deixe `dateISO: ''` até a confirmação da data. Os campos `dateLabel` e `timeLabel` são rótulos de espera, usados quando não existe uma data válida.

`venue.guestArrival`, `reception.startTime` e os horários em `schedule` são textos de apresentação. Eles não mudam a data da cerimônia, não geram agendamentos e não criam bloqueios automáticos.

## Organização dos arquivos

```text
assets/
  images/
    casal/
      antigas/         fotos do começo da história
      pre-wedding/     ensaio, abertura e encerramento
      convite/         fotografia Polaroid, se diferente da antiga
    local/             fotografia ou arte do local
    presentes/         fotografias dos presentes
  videos/              vídeo MP4 do pedido
  legendas/            legendas WebVTT (.vtt)
```

As pastas ainda vazias usam `.gitkeep` para manter a estrutura no Git. As três fotografias fornecidas de Júlia e Victor estão em `assets/images/casal/` e são reutilizadas nas seções e na galeria, sem cópias duplicadas. Os SVGs e as fotos ilustrativas restantes continuam identificados durante o preenchimento.

Exemplo de fotografia, apenas como modelo de configuração:

```js
hero: {
  src: 'assets/images/casal/pre-wedding/abertura.jpg',
  alt: '[DESCRIÇÃO DA FOTOGRAFIA REAL]',
  position: 'center 40%'
},
```

O caminho só funcionará depois de adicionar o arquivo com esse nome. Prefira nomes de arquivos simples, sem espaços, e respeite maiúsculas e minúsculas. Não use caminhos como `C:\Fotos\...`.

Preencha `alt` com uma descrição da imagem. `position` ajusta o enquadramento sem alterar o arquivo original. As legendas visíveis ficam em `photos.old.caption`, `photos.story.caption`, `photos.invitation.caption` e `photos.venue.caption`, conforme a imagem. A legenda da foto principal da história é opcional.

Se `photos.invitation.src` estiver vazio, a Polaroid reutiliza a fotografia antiga; a legenda do convite continua independente. A galeria aceita fotos antigas e do ensaio na mesma lista, na ordem informada, sempre com `src`, `alt` e `caption` próprios.

Use cópias otimizadas das fotografias para a web e guarde os originais fora da pasta pública. O site mantém carregamento tardio das imagens secundárias e fallback local quando uma foto não carrega. As variantes automáticas do Unsplash continuam disponíveis apenas para essas imagens externas; arquivos locais usam a imagem informada.

Marque `photosAreIllustrative: false` depois de substituir todas as fotos ilustrativas. Atualize também a arte/foto e a legenda do local. Enquanto restarem exemplos, mantenha esse indicador global como `true` e use `illustrative: false` nas fotos reais de `photos` e nos respectivos itens de `gallery`; os avisos da abertura e da galeria respeitam essa identificação individual.

## Vídeo e legendas

1. Coloque o vídeo MP4 em `assets/videos/`.
2. Preencha `videoSrc` com o caminho correto. O caminho padrão anterior, `assets/videos/pedido-casamento.mp4`, foi mantido.
3. Use `videoPoster` para uma capa própria, ou deixe vazio para reutilizar a foto de abertura.
4. Se houver legendas, coloque o `.vtt` em `assets/legendas/` e preencha `videoCaptions`.
5. Preencha `proposalDescription` e então altere `videoAvailable` para `true`.

`videoSrc` deve apontar para o arquivo MP4, local ou HTTPS direto. Um link de página de YouTube ou Instagram não substitui o arquivo. A apresentação de espera continua visível quando o vídeo está desativado ou falha.

## Cerimônia, recepção e programação

O mapa da cerimônia usa `venue.mapUrl`; o da recepção usa `reception.mapUrl`. Preencha links HTTPS do Google Maps ou outro serviço de mapas compatível.

Deixe todos os campos de `reception` vazios se a recepção não precisar de um bloco separado. O horário de chegada dos convidados e o dress code também ficam ocultos enquanto vazios.

A programação começa com `schedule: []`, sem horários inventados. Quando os horários reais estiverem definidos, adicione itens neste formato:

```js
schedule: [
  {
    time: '[HORÁRIO REAL]',
    title: '[ATIVIDADE REAL]',
    description: '[ORIENTAÇÃO OPCIONAL]'
  }
],
```

A seção aparece ao existir pelo menos uma atividade com título. A ordem é a do arquivo; os itens não são ordenados automaticamente. `description` e `time` podem ficar vazios quando não forem necessários.

## Padrinhos e madrinhas

Edite `party.message`, `party.dressCode`, `party.arrival`, `party.paletteNote` e `party.notes`.

Cada cor em `party.palette` tem `name` e `color`, no formato `#RRGGBB`. Os nomes aparecem junto às amostras. As cores atuais são sugestões ilustrativas, não escolhas definitivas do casal.

A orientação geral dos convidados fica em `guestDressCode`, separada da roupa dos padrinhos.

## Confirmação de presença

`rsvpDeadline` é um prazo informativo; o comportamento existente não bloqueia envios automaticamente depois da data.

`rsvp.maxCompanions` limita a quantidade apresentada a todos os visitantes:

- `0`: somente o convidado; escolha de acompanhantes oculta.
- `1` a `6`: permite escolher até o número informado.
- Valores acima de seis são limitados a seis. Valores negativos resultam em zero. Valores não inteiros usam o padrão de seis.

O servidor e o banco continuam com o limite existente de seis acompanhantes. Esta opção não altera as regras da API nem cria limites diferentes por convite.

Edite as instruções, os rótulos, os placeholders e as mensagens no bloco `rsvp`. Preserve os modelos `{index}` e `{count}` nos textos dos acompanhantes. As mensagens de sucesso só são mostradas após uma resposta aceita pelo servidor.

`rsvp.messages` distingue indisponibilidade, prévia local, campos inválidos, envio, limite de tentativas, duplicidade, presença, ausência e erro de rede. As regras de validação, o consentimento obrigatório e os dados enviados continuam os mesmos.

## Títulos e textos de apoio

O bloco `copy` permite editar menus, títulos, instruções, botões, avisos, rótulos de acessibilidade e mensagens de Pix. Os títulos têm `title` e `emphasis`, preservando a tipografia da Etapa 1. Textos são inseridos como texto simples; tags HTML não são executadas.

Preserve `{name}`, `{names}`, `{time}` e `{caption}` quando aparecerem em modelos. Não deixe rótulos e mensagens essenciais vazios.

O aviso de JavaScript desativado permanece no HTML porque a configuração JavaScript não pode ser carregada nesse cenário.

## Conferência antes de compartilhar

- Dados pessoais, data, horários, local, acesso e prazo preenchidos.
- Fotografias corretas, descrições e legendas revisadas; avisos ilustrativos removidos somente após a troca.
- Vídeo, capa e legendas conferidos.
- Mapas da cerimônia e da recepção levando ao local correto.
- Programação e dress code exibidos somente quando aplicáveis.
- Presença, ausência, acompanhantes, duplicidade e erro de conexão testados.
- Teclado, menu, galeria, envelope, calendário e telas pequenas revisados.

A Etapa 2 não configura Supabase, não cria login ou painel administrativo e não publica o site. A publicação e o preenchimento de dados reais dependem das informações e da solicitação do casal.


## Continuação — presentes e publicação

O endereço temporário confirmado é `endereço xxxxxxxx`; o nome do local e o link Maps continuam pendentes. Links de mapa sem URL HTTPS ficam ocultos. Fotos e história reais foram preservadas.

O bloco `giftCatalog` é JSON estrito entre marcadores no config.js. A lista de exemplo continua separada, com aviso de demonstração. Para ativar os itens reais e sincronizá-los com o banco, consulte RESERVAS.md. Quantidade e recebimentos não devem ser simulados alterando estados no navegador.

O bloco `site` configura URL oficial, título/descrição de compartilhamento, imagem e indexação. Gere o HTML público com scripts/prepare_public.py; veja PUBLICACAO.md. Para backend remoto, siga SUPABASE.md: o endpoint RSVP agora é a Edge Function protegida, mantendo os campos do formulário.
