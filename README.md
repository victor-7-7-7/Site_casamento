# Nosso casamento

Site de Victor e Júlia em HTML, CSS e JavaScript. A confirmação de presença e a reserva da última unidade de um presente já foram verificadas no Supabase. Os resultados e a confirmação da limpeza estão no [relatório da homologação](SUPABASE.md#relatório-da-homologação).

## Trabalhar nesta cópia

Execute `python server.py` na pasta deste README. O arquivo `assets/scripts/api.js` seleciona o backend para catálogo, reservas e RSVP.

O catálogo exibe 56 ofertas com fotos locais. O link da Shein continua fora da lista pública. Para definir as quantidades desejadas, acompanhar compras e corrigir um registro, consulte [Presentes e reservas](RESERVAS.md).

| Endereço | Destino |
| --- | --- |
| `http://localhost:8080/?backend=sqlite` | SQLite neste computador, para ensaiar os formulários |
| `http://localhost:8080/` | Supabase do casamento, com dados reais |

## Situação da continuação (28/10/2026)

Endereço provisório aplicado; reservas persistentes e administração privada local implementadas; backend Supabase e publicação estática preparados. Os exemplos continuam identificados e não são reservas reais. A validação final teve 19 testes Python aprovados, 424 verificações de interface com DOM simulado e 32 do handler com serviços simulados. O navegador sofreu timeout e o Supabase não foi implantado nem homologado. Nada foi publicado. Consulte [RELATORIO_CONTINUACAO.md](RELATORIO_CONTINUACAO.md), [RESERVAS.md](RESERVAS.md), [SUPABASE.md](SUPABASE.md) e [PUBLICACAO.md](PUBLICACAO.md).

## Começar agora

Na pasta do projeto, execute `python server.py` e abra http://localhost:8080. Requer Python 3.10 ou superior. Encerre com Ctrl+C; use `python server.py --port 8081` se a porta estiver ocupada.

No modo SQLite, os dados ficam em `.data/rsvps.sqlite3` e persistem após reiniciar. Esse diretório é privado e ignorado pelo Git. Para escolher outro arquivo, defina `WEDDING_DATABASE`.

O servidor aceita conexões apenas deste computador. Serve somente a página, o CSS e os assets; valida respostas, exige consentimento, bloqueia duplicatas e limita tentativas. A API pública não tem operações para listar, alterar ou excluir convidados. O arquivo SQLite deve permanecer privado. Para convidados responderem pela internet, configure o Supabase e publique o frontend com HTTPS conforme abaixo.

A versão inclui reservas persistentes preparadas, galeria ampliada com navegação por teclado e download da data em formato `.ics` quando `dateISO` estiver preenchido. Os demais dados ausentes permanecem identificados por placeholders; Pix e links de lojas exigem os dados reais.

## Personalizar

Edite **assets/scripts/config.js**: nomes, iniciais, data com fuso, textos pessoais, versículo, endereço, links, fotos, presentes, valores, Pix, padrinhos e conexão Supabase. A data válida gera automaticamente o dia e o horário exibidos. Enquanto dateISO estiver vazio, o contador mostra traços.

As fotografias externas do Unsplash são ilustrativas; substitua por fotos próprias em assets/images e atualize src e alt. Depois marque photosAreIllustrative como false. Há fallback local quando uma foto não carrega. A arte assets/images/local-aquarela.svg é uma ilustração decorativa, não uma representação do local real. Substitua-a pela arte desejada.

Presentes, valores e paleta permanecem identificados como exemplos. O catálogo real é configurado em `giftCatalog`, no config.js, e sincronizado com SQLite ou Supabase. A disponibilidade e as reservas reais vêm do servidor, com controle de quantidade e concorrência. Consulte [RESERVAS.md](RESERVAS.md). Pix vazio não permite copiar nem simula pagamento. A chave informada é pública; preencha somente quando o casal fornecer os dados.

Adicione assets/videos/pedido-casamento.mp4 e marque videoAvailable como true. Adicione legendas .vtt, configure videoCaptions e descreva o pedido em proposalDescription. O vídeo permanece com fallback se faltar ou falhar.

## Guia da Etapa 2

O [Guia de personalização](GUIA_PERSONALIZACAO.md) mostra todos os campos e as pastas de fotos, vídeo e legendas. A configuração agora inclui convite, Polaroid independente, chegada dos convidados, recepção, programação opcional, dress code e textos do formulário. Os nomes, a data, a história fornecida e três fotografias de Júlia e Victor já foram inseridos; as demais informações pessoais ainda aguardam preenchimento.

Edite `rsvp.maxCompanions` com um inteiro de 0 a 6 para restringir as opções da interface. O prazo de confirmação continua informativo. Recepção, programação, chegada e dress code ficam ocultos quando vazios. Nomes, data e local são reutilizados no convite e calendário.

Os textos de apoio estão em `copy`; as mensagens do formulário, em `rsvp.messages`. Os valores existentes foram preservados. As fotografias antigas e do ensaio podem ser reunidas em `gallery`, com legendas individuais. O vídeo pode usar caminho próprio em `videoSrc`, capa em `videoPoster` e legendas em `videoCaptions`.

## Backend local e Supabase

O RSVP local continua com o mesmo payload, consentimento, acompanhantes, ausência e duplicidade. A lista real de presentes pode ser sincronizada com `python manage.py sync-gifts`. Consultar reservas e registrar entrega/pagamento conferido são operações privadas pelo comando `manage.py`; o servidor não expõe dados de convidados.

A versão remota agora chama a Edge Function `wedding-api`, em vez de inserir diretamente na Data API. A função valida campos e tamanho, aplica limite persistido e usa operações SQL transacionais. Os scripts ativam RLS e revogam acesso direto de visitantes às tabelas e funções. A chave privilegiada fica somente no runtime do backend.

As evidências das gravações e da verificação de permissões no projeto existente estão no [relatório da homologação](SUPABASE.md#relatório-da-homologação).

## Preparar publicação

Use `python server.py` para testar localmente. Para preparar apenas os arquivos públicos, execute `python scripts/prepare_public.py --output dist/public`. Isso não publica o site e não inclui SQLite, testes, SQL, `.env` ou relatórios. Consulte [PUBLICACAO.md](PUBLICACAO.md) para metadados, domínio, cabeçalhos, versão definitiva e QR Codes.

O Python local não funciona automaticamente em hospedagem estática. A publicação futura requer Supabase homologado, HTTPS e uma nova solicitação. O pacote de revisão criado nesta execução está em `dist/revisao-2026-10-28/`.

## QR Codes e revisão final

Use a URL definitiva publicada com #presentes, #pix, #local e #confirmacao. Exemplo: https://seu-dominio.com/#confirmacao. Gere e teste os QR Codes com essa URL antes de imprimi-los.

Quando o domínio estiver definido, confira nele o catálogo, a origem HTTPS permitida pela função e os links do convite em um celular.


## Validação

Execute `python -m unittest discover -s tests -v`. A suíte verifica persistência SQLite, duplicatas simultâneas, recusa de presença, acompanhantes, entradas inválidas, origem das requisições, limite de tentativas e bloqueio de acesso aos arquivos privados. A suíte foi ampliada para cobrir também reservas concorrentes, quantidades, privacidade e preparo dos arquivos públicos; os resultados atuais estão em [SUPABASE.md](SUPABASE.md).

Para incluir o teste em navegador, defina `RUN_BROWSER_TESTS=1` e execute o mesmo comando. No Windows, ele usa Edge ou Chrome e um banco temporário para cada tamanho de janela.

Execute também `node tests/run_personalization.mjs` para verificar os contratos da interface e da Edge Function com serviços simulados.

## Etapa 1 — Aprimoramento visual (26/10/2026)

A interface recebeu uma revisão de tipografia, espaçamentos, cores, fotografia de abertura, galeria, envelope, presentes, formulário, local e orientações aos padrinhos. A configuração continua exclusivamente em `assets/scripts/config.js`; servidor, SQL, contratos da API e regras de validação foram preservados.

O CSS foi organizado com uma base para telas pequenas e adaptações em 540, 761 e 1000 pixels. O convite agora acompanha a altura do conteúdo; a paleta apresenta os nomes das cores; as fotografias Unsplash usam variantes responsivas. O ramo decorativo é um SVG local, sem biblioteca adicional.

Validação desta etapa: os seis testes do servidor passaram. Os testes opcionais de navegador foram tentados em 320, 768 e 1440 pixels, mas a execução do Edge encontrou restrições de acesso e timeouts; o Chrome também não concluiu a inicialização de teste. Portanto, a revisão visual e das interações em navegador permanece pendente. Consulte `RELATORIO_ETAPA_1.md` para o escopo e o roteiro de conferência.

## Verificação da personalização

Os seis testes Python originais continuam disponíveis com `python -m unittest discover -s tests -v`. Foi acrescentado um harness que executa o JavaScript com DOM simulado, sem pacotes externos. Em um ambiente com Node.js disponível, pode ser executado com:

```text
node tests/run_personalization.mjs
```

Nesta etapa, o código foi executado no ambiente V8 disponível à revisão: passaram 374 verificações, incluindo a comparação com a configuração anterior. O runner local não inclui essa configuração anterior privada, portanto executa os cenários atuais. Essa verificação cobre conteúdo, blocos opcionais, interações e contratos de envio simulados; não valida layout, reprodução real de mídia ou validação nativa do navegador. A revisão visual continua pendente conforme a Etapa 1. Consulte `RELATORIO_ETAPA_2.md`.

## Dados de Júlia e Victor (27/10/2026)

Foram preenchidos `bride: 'Júlia'`, `groom: 'Victor'`, monograma `J & V` e cerimônia em **11/11/2027 às 17h**, com `dateISO: '2027-11-11T17:00:00-03:00'` e fuso `America/Sao_Paulo`. Convite, abertura, contador e calendário usam essa configuração; no arquivo `.ics`, o início corresponde a `20271111T200000Z`.

A referência bíblica é **1 Coríntios 13:4–7**; o texto permanece identificado como pendente da escolha de tradução/redação. A narrativa fornecida foi preservada em `conteudos/historia-para-validar.txt` e aplicada em `story`, para revisão futura dos noivos.

As três fotografias do pacote foram copiadas sem alterar seus bytes ou caminhos, em `assets/images/casal/`, e são reutilizadas nas seções e na galeria. `photosAreIllustrative` continua `true` porque faltam a fotografia antiga e a arte definitiva do local. Cada foto real tem `illustrative: false`, evitando avisos incorretos na abertura e na galeria.

Validação: seis testes do servidor aprovados; 383 verificações de JavaScript com DOM simulado; fotos e fallback conferidos por HTTP. A tentativa de navegador em 320, 768 e 1440 pixels encontrou timeout e erros de inicialização/acesso do Edge. A revisão visual permanece pendente. Veja `RELATORIO_DADOS_REAIS.md`.
