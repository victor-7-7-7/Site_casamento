# Relatório — Dados de Júlia e Victor

Data: 27/10/2026.

## Alterações

- Configuração preenchida com **Júlia** em `bride`, **Victor** em `groom` e monograma **J & V**, preservando a ordem do objeto existente.
- Cerimônia: **11 de novembro de 2027, às 17h**, fuso `America/Sao_Paulo`. Data ISO: `2027-11-11T17:00:00-03:00`.
- Referência **1 Coríntios 13:4–7**; o campo do versículo sinaliza que falta confirmar a tradução e a redação, sem reproduzir um texto não escolhido.
- História aplicada a partir de `conteudos/historia-para-validar.txt`, preservando a redação fornecida. A narrativa continua sujeita à revisão dos noivos, conforme as instruções.
- Fotos copiadas do pacote `casamento_victor_julia_arquivos.zip`, com bytes e caminhos preservados: `assets/images/casal/casal-abracados.jpg`, `pedido-casamento.jpg` e `casal-beira-mar.jpg`.
- Abertura com a foto abraçados; Polaroid com o pedido; história e encerramento com a foto diante do mar. As três imagens também aparecem na galeria, reutilizando os mesmos arquivos e usando legendas sem datas ou episódios adicionais.
- Descrições alternativas e posições de enquadramento configuradas após inspeção das imagens originais. A verificação completa dos cortes no layout permanece pendente do navegador.
- `photosAreIllustrative` mantido como `true`. Fotos reais são identificadas individualmente para que abertura e galeria não recebam avisos de imagem ilustrativa. A fotografia antiga permanece claramente sinalizada como pendente; a arte do local continua ilustrativa.

Arquivos de código alterados: `assets/scripts/config.js` e `assets/scripts/app.js`. Os testes de interface foram ajustados para uma galeria com quantidade configurável e para uma configuração que já contém data e legendas. README e guia foram atualizados. Adicionados os três JPEGs, o texto fornecido e este relatório.

HTML, CSS, servidor Python, scripts SQL e os seis testes de servidor foram preservados. Não houve alteração de Supabase, autenticação, regras de validação, contratos da API ou publicação.

## Validação

- `python -m unittest discover -s tests -v`: **seis testes aprovados**, com o teste opcional de navegador ignorado na execução padrão (`OK (skipped=1)`).
- **383 verificações de JavaScript com DOM simulado aprovadas**, incluindo vínculos, data na abertura/convite/local, contador, calendário, galerias, Pix, formulário e fallback de fotografia. Isso não substitui um navegador real.
- Data e horário no `.ics`: **`DTSTART:20271111T200000Z`**, correspondente a 17h em São Paulo.
- Texto da configuração comparado com o arquivo da história: conteúdo preservado.
- JPEGs comparados byte a byte com o ZIP; três fotos e imagem de fallback servidos por HTTP com status 200 e conteúdo íntegro.
- Comparação confirmou a preservação de HTML, CSS, servidor, SQL e dos testes de servidor. Campos de local, RSVP, Pix, presentes, padrinhos e demais dados fora do escopo permaneceram como antes.
- Teste de navegador tentado em **320, 768 e 1440 pixels**: timeout na menor largura e falhas de inicialização do Edge nas demais, com mensagens de acesso negado em Crashpad/Mojo. Não foi obtido o marcador de conclusão da interface; **a homologação visual e mobile continua pendente**.

## Dados ainda pendentes

Tradução e texto do versículo; fotografia antiga e arte/foto definitiva do local; nome/endereço/mapa e acesso; prazo de RSVP; Pix e recebedor; revisão dos presentes e paleta; horários de chegada e recepção; programação; orientações de vestimenta; textos pessoais de abertura, convite, encerramento e padrinhos; vídeo, capa e legendas do pedido. Os campos correspondentes foram mantidos vazios ou com seus placeholders anteriores.
