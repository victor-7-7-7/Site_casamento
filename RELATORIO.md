# Relatório do projeto — Site de casamento

Data da revisão: 22/10/2026.

Este relatório descreve o conteúdo atual do projeto, os testes executados e as pendências para publicação. O histórico Git consultado contém um commit, `9939a9d`, de 28/09/2026, com a mensagem “alterações”, reunindo 14 arquivos e 1.088 linhas adicionadas. Não havia alterações locais rastreadas no início desta revisão.

## 1. Estrutura e apresentação

Foi desenvolvido um site em português com HTML, CSS e JavaScript, sem instalação de pacotes ou etapa de compilação. O visual utiliza tons claros, verde oliva, tipografia serifada e imagens ilustrativas.

A página reúne:

- Abertura com nomes do casal, fotografia e chamada para confirmação de presença.
- Contagem regressiva e download da data no calendário em arquivo `.ics`.
- História do casal, versículo e galeria de memórias.
- Convite em envelope animado.
- Espaço para vídeo do pedido de casamento.
- Lista de presentes e contribuições simbólicas via Pix.
- Formulário de confirmação de presença.
- Local da cerimônia e link para mapa.
- Orientações aos padrinhos e madrinhas sobre roupas, paleta e chegada.
- Mensagem final do casal.

Há estilos para diferentes tamanhos de tela, menu móvel, foco visível, link para pular ao conteúdo e suporte à preferência por movimento reduzido. Esses recursos foram identificados no código; a revisão visual permanece pendente.

## 2. Recursos interativos

- Galeria com ampliação, navegação por botões e teclado e retorno do foco ao fechar.
- Contador atualizado automaticamente quando uma data válida é configurada.
- Convite com abertura pelo selo e ao entrar na área visível da página.
- Filtros de presentes por disponibilidade, reserva e itens recebidos.
- Janela de Pix com valor sugerido, recebedor e cópia da chave quando preenchida. O site não confirma pagamentos.
- Campos dinâmicos para até seis acompanhantes e tratamento da resposta de ausência.
- Mensagens de sucesso, duplicidade, indisponibilidade e falha no envio.
- Conteúdo alternativo para imagens e vídeo indisponíveis.

Os dados editáveis foram centralizados em `assets/scripts/config.js`. O estado dos presentes é atualizado manualmente nesse arquivo.

## 3. Confirmações de presença e servidor local

Foi implementado um servidor Python com biblioteca padrão, iniciado por `python server.py`, disponível por padrão em `http://localhost:8080` e restrito a este computador.

O servidor grava respostas em SQLite, no arquivo `.data/rsvps.sqlite3`. A implementação inclui validação dos campos, consentimento obrigatório, bloqueio de duplicatas por nome normalizado e telefone, verificação da origem das requisições e limite de tentativas.

O acesso web é limitado à página, aos estilos e aos assets. A API pública não oferece operações para consultar, alterar ou excluir respostas. O diretório de dados é ignorado pelo Git.

## 4. Integração preparada com Supabase

O frontend contém envio de confirmações para a API do Supabase quando a URL e a chave pública são configuradas. Também foram preparados:

- `supabase/setup.sql`: tabela de respostas, validações, unicidade, RLS e permissões de inserção, sem concessão de leitura, alteração ou exclusão aos visitantes.
- `supabase/verify.sql`: verificações de permissões, duplicidade e consistência, com reversão dos registros de teste.
- `README.md`: instruções para execução local, personalização, configuração, testes, publicação e QR Codes.

A URL e a chave do Supabase estão vazias na configuração atual. O README registra que o banco remoto não foi provisionado nem testado nesta versão. Esta revisão não consultou nem alterou um projeto remoto.

## 5. Testes e validação

Foi executado nesta revisão:

```text
python -m unittest discover -s tests -v
```

Resultado: **seis testes do servidor aprovados e um teste opcional de navegador ignorado**, com saída `OK (skipped=1)`.

A suíte verificou:

- Gravação das respostas em SQLite e rejeição de duplicatas.
- Bloqueio de duplicatas enviadas simultaneamente.
- Respostas de ausência e pessoas diferentes com o mesmo telefone.
- Rejeição de campos e combinações inválidas.
- Controle da origem das requisições e bloqueio de acesso a arquivos privados.
- Limite de tentativas de envio.

O teste de navegador depende de `RUN_BROWSER_TESTS=1` e não foi habilitado nesta revisão. O README relata restrições e timeout em tentativas anteriores. A aparência e as interações no navegador ainda precisam de validação final. A integração remota com Supabase e o uso de Pix real não foram testados.

## 6. Pendências para publicação

1. Preencher nomes, data, horário, mensagens, história, versículo e prazo de confirmação.
2. Informar local, endereço, mapa e orientações de acesso.
3. Substituir as fotografias ilustrativas e personalizar a arte do local.
4. Adicionar vídeo e legendas, caso sejam utilizados.
5. Revisar presentes, valores, links de lojas e estados dos itens.
6. Configurar a chave Pix e conferir o recebedor.
7. Preencher as orientações definitivas dos padrinhos e madrinhas.
8. Provisionar e configurar o Supabase; executar os scripts e testar o envio no ambiente publicado.
9. Concluir a revisão em navegador e celular, incluindo acessibilidade e cenários de erro.
10. Publicar os arquivos públicos com HTTPS e gerar QR Codes com a URL definitiva.

O projeto contém a estrutura e os recursos principais implementados, com seis testes locais aprovados. A personalização e a validação final ainda são necessárias para uso pelos convidados. A publicação não foi comprovada nesta revisão.
