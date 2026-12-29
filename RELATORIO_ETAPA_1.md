# Etapa 1 — Relatório de aprimoramento visual

Data: 26/10/2026.

## Escopo e situação

As melhorias foram implementadas sobre a estrutura existente. Foram preservados os IDs, os campos do formulário, a configuração centralizada, a lógica das interações e o fluxo de confirmação de presença. Não houve publicação, configuração de serviços remotos ou personalização definitiva.

Os seis testes do servidor passaram. A homologação visual ainda depende de uma execução de navegador bem-sucedida: as tentativas automatizadas neste ambiente encontraram bloqueios de acesso e timeouts. Por isso, a aparência final, a ausência de rolagem horizontal e todas as interações visuais não são declaradas validadas em navegador.

## Análise inicial

Antes das alterações, foram examinados a estrutura de arquivos, o README, a configuração, o HTML, o CSS, o JavaScript, o servidor e a suíte de testes. As dependências identificadas são a biblioteca padrão do Python para o servidor, recursos nativos do navegador para as interações, fontes Google e fotografias ilustrativas do Unsplash. A conexão remota continua opcional e desativada na configuração atual.

Os principais pontos de melhoria encontrados no código eram textos auxiliares muito pequenos, pouca diferenciação entre informações, campos e estados, dimensões rígidas do envelope, tratamento limitado de conteúdo longo e pouca hierarquia para data, horário e endereço. A revisão buscou corrigir esses pontos sem inserir informações pessoais definitivas.

## Arquivos modificados e adicionados

| Arquivo | Alteração |
| --- | --- |
| `style.css` | Revisão da identidade visual e organização dos estilos, com base para telas pequenas, componentes, estados, adaptações de layout e acessibilidade. |
| `index.html` | Versículo junto à narrativa, agrupamento de data/horário/local, instrução de preenchimento e descrição acessível do formulário; redução das variações de fontes solicitadas. |
| `assets/scripts/app.js` | Variantes responsivas das imagens Unsplash, identificação visual dos estados dos presentes e nomes visíveis das cores da paleta. |
| `assets/images/ramo-oliva.svg` | Novo ornamento vetorial local e discreto, utilizado apenas como decoração. |
| `README.md` | Registro desta etapa e das limitações da validação. |
| `RELATORIO_ETAPA_1.md` | Este relatório. |

O arquivo anterior `RELATORIO.md` foi preservado.

## Melhorias implementadas

- **Identidade:** cores marfim, oliva e bege, títulos serifados, textos auxiliares maiores, espaçamentos fluidos, bordas delicadas e sombras discretas.
- **Abertura:** fotografia com moldura interna, tratamento de contraste, destaque para nomes e data e chamada principal com área de toque confortável. A seção cresce com o conteúdo.
- **História e versículo:** fotografia em arco, moldura fina, Polaroid sobreposta e versículo em bloco próprio após a narrativa.
- **Galeria:** duas colunas em telas pequenas e composição em três colunas em telas maiores, legendas legíveis e janela ampliada com rolagem interna.
- **Contagem regressiva:** quatro unidades com larguras flexíveis, divisórias discretas e números proporcionais à tela.
- **Convite:** envelope em tons de oliva, selo com aparência de lacre, cartão com borda dupla e fotografia Polaroid. A altura acompanha o conteúdo, substituindo o posicionamento rígido anterior.
- **Vídeo:** moldura em arco e apresentação de espera coerente com a identidade visual.
- **Data e local:** informações agrupadas em “Quando” e “Onde”, mantendo os dados vinculados à configuração e o botão de localização.
- **Presentes e Pix:** cartões com espaçamento consistente, estados diferenciados por texto e cor, filtros com área de toque mínima de 44 pixels e janela de contribuição refinada.
- **Confirmação:** formulário em superfície clara, instruções de obrigatoriedade, campos maiores, escolhas de presença destacadas quando selecionadas e mensagens de retorno diferenciadas.
- **Padrinhos:** orientações em cartões e identificação textual das cores da paleta, além das amostras visuais.
- **Encerramento:** fotografia, tratamento de contraste, título com maior destaque e assinatura separada por linha discreta.

A implementação mantém carregamento tardio das imagens secundárias, fornece `srcset` e `sizes` para fotos Unsplash e mantém o fallback local. Foram reduzidas as variantes de fontes solicitadas. As animações se concentram em opacidade e transformação, sem bibliotecas novas, e respeitam movimento reduzido.

## Funcionalidades preservadas

Menu móvel e fechamento por Escape; navegação por âncoras; contador; arquivo `.ics`; abertura do envelope pelo selo e por observação de visibilidade; galeria ampliada com navegação por teclado e retorno de foco; filtros e estados dos presentes; links de lojas e mapas; janela e cópia de chave Pix; fallback do vídeo; campos dinâmicos de acompanhantes; envio de presença e ausência; mensagens de erro e duplicidade.

Não foram alterados `server.py`, `assets/scripts/config.js`, `supabase/setup.sql`, `supabase/verify.sql` nem `tests/test_site.py`. A lógica de RSVP a partir da declaração do formulário até o final de `app.js` permaneceu idêntica à versão anterior. Nenhuma migração, autenticação, permissão ou regra de segurança do projeto foi modificada.

## Resultados dos testes

### Servidor

Comando executado:

```powershell
python -m unittest discover -s tests -v
```

Resultado: **seis testes aprovados; teste opcional de navegador ignorado**, com saída `OK (skipped=1)`.

Os testes cobriram persistência SQLite, duplicatas simultâneas, ausência, pessoas diferentes com o mesmo telefone, validação de entradas, origem das requisições, bloqueio de arquivos privados e limite de tentativas. Os dados utilizados são temporários e independentes do banco de respostas do casal.

### Navegador

Foi habilitado `RUN_BROWSER_TESTS=1` e executada a suíte opcional existente para 320, 768 e 1440 pixels. A primeira tentativa apresentou timeouts nas duas menores larguras e ausência do resultado esperado na maior largura, com erros de acesso ao perfil do Edge nos logs.

Uma tentativa fora da restrição inicial também não concluiu: houve timeouts nas três larguras e um arquivo de cache temporário permaneceu em uso durante a limpeza. O Chrome foi verificado separadamente com perfil isolado, inclusive fora do OneDrive, mas também não concluiu a inicialização de teste.

Esses resultados não comprovam um defeito da interface, mas impedem aprovar a revisão visual e as interações pelo navegador neste ambiente. Não foram obtidas capturas de tela confiáveis. A suíte não foi alterada para contornar ou esconder falhas.

### Verificações adicionais

- `git diff --check`: sem erros de formatação.
- IDs existentes preservados, sem IDs duplicados.
- Nomes, tipos e atributos de validação dos campos preservados.
- Trecho responsável pelo fluxo de RSVP comparado com o Git e confirmado sem alterações.
- Servidor, configuração, scripts SQL e testes comparados com o Git e confirmados sem alterações.
- Novo SVG verificado como XML válido.
- Contraste calculado para seis pares principais de texto e fundo: todos acima de 4,5:1, com resultados entre 4,60:1 e 10,68:1. Essa verificação não substitui uma auditoria completa de acessibilidade.

## Pendências e roteiro de revisão

Em um navegador que permita executar a interface, revisar:

1. Larguras de 320, 375, 540, 760, 768, 1000 e 1440 pixels, inclusive orientação horizontal e zoom de 200%.
2. Ausência de cortes, sobreposição e rolagem horizontal, com nomes, narrativas e endereços longos.
3. Menu por toque e teclado, fechamento por Escape e foco visível.
4. Galeria por botões e setas, fechamento e retorno do foco.
5. Abertura do envelope, legibilidade do cartão e acesso ao link do mapa.
6. Filtros de presentes e estados disponível, reservado e recebido.
7. Pix sem chave e, em uma etapa autorizada de personalização, cópia da chave real e recebedor.
8. Formulário por teclado e celular, acompanhantes, ausência, sucesso, erro e duplicidade.
9. Data válida, contagem regressiva e download `.ics` em uma configuração de teste isolada.
10. Movimento reduzido, leitor de tela, vídeo ausente e indisponibilidade de fotos/fontes externas.

Não há regressões identificadas nas verificações aprovadas do servidor e de preservação do código. A validação em navegador permanece uma condição pendente para concluir a homologação desta etapa.

## Recomendações para a próxima etapa

Concluir primeiro a revisão visual e funcional em navegador, usando o roteiro acima e as fotografias e textos finais quando forem disponibilizados. Medir o carregamento real antes de decidir por qualquer ferramenta adicional. Personalização definitiva, configuração do Supabase e publicação dependem de nova solicitação e não foram iniciadas.
