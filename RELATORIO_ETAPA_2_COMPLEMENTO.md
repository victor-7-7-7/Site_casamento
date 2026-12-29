# Etapa 2 — personalização provisória concluída

Data da revisão final: 28/10/2026.

## Implementado

- `venue.address` definido exatamente como `endereço xxxxxxxx`.
- Nome do local, mapa e demais dados desconhecidos continuam pendentes. Botões sem link HTTPS ficam ocultos e sem href.
- Mantidos Júlia e Victor, 11/11/2027 às 17h em America/Sao_Paulo e referência 1 Coríntios 13:4–7. Não foi escolhida tradução do texto bíblico.
- História fornecida e três fotos reais preservadas. O teste de hashes confirma os bytes originais das fotografias.
- Presentes, estados, preços e sugestões simbólicas demonstrativos passam a ter avisos explícitos; não são tratados como catálogo real.

## Arquivos modificados

`assets/scripts/config.js`, `assets/scripts/app.js`, `index.html`, `GUIA_PERSONALIZACAO.md` e `README.md`. O endereço continua centralizado no config.js.

## Testes e problemas

Os seis testes originais passaram na validação consolidada. Conteúdo, mapas e configuração também foram exercitados pelo harness JavaScript. Uma primeira execução encontrou timeout no primeiro arquivo estático no Windows; o servidor recebeu uma resolução de MIME baseada no mapa padrão, evitando inicialização do registro do Windows. As execuções seguintes passaram.

## Pendências e próxima etapa

Continuam pendentes local/endereço/mapa definitivos, tradução do versículo, mensagem de abertura/final, texto do convite, orientações, prazo RSVP e vídeo. Nenhum dado foi inventado para preenchê-los. O relatório original da Etapa 2 foi preservado. A implementação de reservas está descrita na Etapa 3.
