# Supabase — frontend conectado ao projeto existente

## Relatório da homologação

O frontend desta pasta usa a função `wedding-api` do projeto `ouyifoampyhizdwtthci`. A configuração pública está em `assets/scripts/config.js`. O arquivo `assets/scripts/api.js` seleciona o destino do catálogo, das reservas, das compras e do RSVP. Em `http://localhost:8080/?backend=sqlite`, o catálogo, as reservas e o RSVP usam o servidor Python. O endereço sem o parâmetro usa o Supabase configurado.

### Lista e acompanhamento de compras em 26/12/2026

O catálogo ativo contém 56 ofertas identificadas e um link da Shein pendente. O Edge carregou os 57 cartões com os links das ofertas e os quatro links de cupom. O casal definiu uma unidade por oferta identificada. Para os kits, essa unidade corresponde ao conjunto completo. As 56 ofertas estão habilitadas para reserva e confirmação de compra. O link da Shein aguarda identificação. O fluxo de ativação e a correção administrativa estão em [Presentes e reservas](RESERVAS.md).

A versão 7 de `wedding-api` expõe `POST /purchases` e usa as tabelas existentes. Na API real, uma reserva de teste foi convertida em compra com HTTP 201. Repetir o envio devolveu o mesmo comprovante. Outra tentativa de reservar a última unidade recebeu HTTP 409. O catálogo manteve o presente e o link original, com zero unidades livres e sem campos pessoais. A correção administrativa liberou a unidade. A consulta após a limpeza encontrou zero presentes e zero reservas desse teste.

A suíte local passou com 23 testes Python, incluindo Edge em três janelas, e com 449 verificações simuladas de interface e 36 da Edge Function. O domínio definitivo e a publicação continuam pendentes.

### Evidências das rodadas anteriores em produção

| Operação | Evidência |
| --- | --- |
| RSVP | O histórico do projeto registra persistência no banco, HTTP 409 no reenvio e zero registros do teste após a limpeza. |
| Primeira reserva | O catálogo exibia uma unidade disponível. O envio retornou HTTP 201 e o PostgreSQL confirmou a reserva `3ae7fb3f-0baa-43e9-b5b2-41cf8397079c` com quantidade 1. |
| Última unidade | A disponibilidade passou de 1 para 0, com estado `reservado`. Uma segunda solicitação retornou HTTP 409. O banco continha apenas a primeira reserva para esse presente. |
| Limpeza | Após remover a reserva e o presente fictícios, a consulta encontrou zero linhas correspondentes nas duas tabelas. |
| Acesso | A conferência do banco encontrou RLS nas quatro tabelas e ausência de acesso direto de leitura pelo visitante anônimo. |

### Conferência desta cópia em 25/12/2026

- Passaram os 20 testes Python, incluindo a verificação no Edge com janelas configuradas para 320, 768 e 1440 pixels. O navegador testou a galeria, o convite, o Pix sem chave e o envio de RSVP ao SQLite. A verificação de foco passou a aguardar o evento de fechamento da galeria.
- Passaram 445 verificações da interface com DOM simulado e 32 da Edge Function com serviços simulados. Elas incluem seleção de backend, disponibilidade após reserva, conflitos e falhas de conexão.
- A consulta real a `GET /gifts` retornou HTTP 200 com zero itens e autorizou a origem `http://localhost:8080`. No Edge, a página exibiu “A lista de presentes será disponibilizada em breve.” Nesta conferência, o acesso remoto foi somente de leitura.
- Para a publicação, faltam o catálogo aprovado pelo casal e a validação da página e do CORS no domínio HTTPS definitivo. O endereço da cerimônia é provisório. A chave Pix depende do casal caso queiram oferecer essa opção.

## Registro histórico de 29/10/2026

Configuração conferida novamente em 29/10/2026: `https://ouyifoampyhizdwtthci.supabase.co`, chave publishable fornecida pelo casal e função `wedding-api`. Os arquivos `assets/scripts/config.js`, `app.js` e `gifts.js` já continham a integração solicitada e foram preservados. Nenhuma chave privada foi adicionada ao frontend. Nenhum banco, tabela, política, secret ou função remota foi criado ou alterado. O site não foi publicado.

O frontend envia `apikey` nos três endpoints, sem `Authorization: Bearer` e sem cookies, conforme a [documentação de cabeçalhos do Supabase](https://supabase.com/docs/guides/functions/auth-headers):

| Operação | Método e caminho |
| --- | --- |
| Consultar presentes | `GET /functions/v1/wedding-api/gifts` |
| Confirmar presença ou ausência | `POST /functions/v1/wedding-api/rsvp` |
| Reservar presente | `POST /functions/v1/wedding-api/reservations` |

`giftCatalog.demo=false` ativa o catálogo remoto; `items=[]` não importa, remove ou altera registros. Os exemplos locais são preservados na configuração, mas não substituem o catálogo remoto. O catálogo consultado está vazio, portanto a página informa que a lista será disponibilizada em breve. O Pix continua separado e sem confirmação automática de pagamento.

RSVP exige resposta JSON com `saved: true`; reservas continuam exigindo também `reservation_id`. Falhas remotas não são convertidas em gravações locais. Com esta configuração, abrir o site em `http://localhost:8080` também usa Supabase. Para uma prévia exclusivamente SQLite, usar uma cópia local da configuração com URL/chave vazias; os testes de navegador fazem isso somente em memória.

## Verificações desta configuração

- Consulta autenticada pelo conector: URL e chave publishable correspondem aos dados fornecidos; a chave está ativa. Função `ACTIVE`, versão 4, `verify_jwt=false`; fonte remota corresponde à local, desconsiderando a quebra de linha final.
- Consulta HTTP real a `/gifts` com origem `http://localhost:8080`: HTTP 200, CORS correspondente e `gifts: []`. Os preflights OPTIONS dos três endpoints retornaram HTTP 204, autorizando GET/POST e os cabeçalhos apikey/content-type nessa origem.
- JavaScript executado no V8 disponível nesta sessão: 439 verificações da interface e 32 do handler, todas aprovadas. Rede, DOM e banco são simulados nesses testes; Node.js não está disponível no PATH para executar diretamente `node tests/run_personalization.mjs`.
- Suíte Python (`python -m unittest discover -s tests -v`): 19 testes funcionais aprovados e 1 teste opcional de navegador ignorado por exigir `RUN_BROWSER_TESTS=1`. Os testes usam bancos SQLite temporários locais; não gravam no Supabase. O navegador não foi executado nesta conferência. Tentativas anteriores, registradas nos relatórios, tiveram timeouts e erros de acesso; a verificação visual permanece pendente.

A CSP gerada também foi conferida: connect-src permite a própria origem e o projeto Supabase configurado. O preparo dos arquivos públicos passou pela verificação existente de chaves privadas.

Ainda é necessário revisar a interface em celular e desktop num navegador funcional, homologar envios reais de RSVP e reservas (incluindo duplicatas, concorrência, idempotência e limite de frequência), conferir persistência e permissões no Supabase e testar CORS com o domínio HTTPS definitivo. Esses testes de escrita não foram feitos porque alterariam o banco existente. Não executar os scripts SQL nem sincronizar o catálogo como parte desta configuração.

As instruções abaixo descrevem a arquitetura e a preparação original para projetos novos; não são passos a executar no projeto existente.

## Arquitetura

O frontend estático chama `wedding-api` por HTTPS. A Edge Function valida origem exata, chave pública, tamanho do corpo, campos, consentimento e limite de tentativas antes de gravar. A função usa a chave de servidor fornecida pelo runtime para falar com PostgreSQL. Não há operação administrativa pública.

As tabelas `wedding_rsvps`, `wedding_gifts`, `wedding_gift_reservations` e `wedding_rate_limits` têm RLS ativada. Visitantes (`anon` e `authenticated`) não recebem SELECT, INSERT, UPDATE ou DELETE, nem EXECUTE nas funções. Não há views que contornem RLS. As funções são `SECURITY INVOKER`, com `search_path` vazio, e permitem execução somente por `service_role` e pelo administrador do banco.

O catálogo retorna somente campos dos presentes, quantidade restante e estado agregado. Nomes, telefones, consentimento, identificadores de reserva e histórico não são incluídos.

## Preparação do banco — sem executar automaticamente

1. Identificar o projeto Supabase correto e guardar um backup privado se ele já tiver dados.
2. Em um projeto novo, executar `supabase/setup.sql` uma vez no SQL Editor autenticado.
3. Executar `supabase/reservations.sql` uma vez. Ele cria as tabelas de presentes/reservas/limite e revoga a escrita pública do modelo RSVP anterior, incluindo grants por coluna e a policy antiga. Em um projeto com a tabela RSVP já criada pelo script anterior, pular setup.sql e aplicar reservations.sql após revisão.
4. Executar `supabase/verify.sql`. O script testa permissões, idempotência, capacidade, recebimento, limite e validações dentro de uma transação com rollback. Nenhum dado de teste é mantido.
5. Rodar o Security Advisor do projeto e corrigir avisos pertinentes. O script local não comprova permissões de um banco remoto.

Esses scripts não são migrações já aplicadas. Não repetir CREATE TABLE sobre estruturas existentes; usar revisão/migração incremental se alguma parte já tiver sido instalada. O setup não recria nem apaga o banco SQLite.

## Função e variáveis

Fonte: `supabase/functions/wedding-api/index.js`, JavaScript sem SDK ou dependências externas. A configuração `supabase/config.toml` aponta para esse entrypoint. O `verify_jwt=false` é intencional para convidados sem login; a validação da chave pública e das demais condições ocorre no handler. Isso não habilita administração.

Configurar os secrets no ambiente da função, sem colocá-los em arquivos públicos:

| Variável | Uso |
|---|---|
| `SUPABASE_URL` | URL do projeto; fornecida pelo runtime |
| `SUPABASE_SERVICE_ROLE_KEY` | Credencial privilegiada do runtime; nunca frontend |
| `WEDDING_ALLOWED_ORIGINS` | Origens permitidas separadas por vírgula, sem barra final nem caminho; em produção, HTTPS |
| `WEDDING_PUBLISHABLE_KEY` | A mesma chave pública `sb_publishable_...` de config.js |
| `WEDDING_RATE_SECRET` | Segredo aleatório de pelo menos 32 caracteres para HMAC do endereço de origem |

Exemplo sem valores em `supabase/functions/.env.example`. Em desenvolvimento, o arquivo real é `supabase/functions/.env`, ignorado pelo Git. Não reutilizar secrets em config.js. Um segredo de frequência pode ser gerado localmente com `python -c "import secrets; print(secrets.token_hex(32))"`; não compartilhar a saída.

A função do projeto existente está ativa e não foi reimplantada nesta configuração. Para uma implantação futura explicitamente solicitada, usar o painel ou uma CLI instalada e autenticada, consultando `supabase --help` e a ajuda dos subcomandos da versão instalada. Respeitar o entrypoint e a configuração da função.

Os campos `supabase.url`, `supabase.publishableKey` e `supabase.functionName` (`wedding-api`) já estão preenchidos em config.js para o projeto existente. Na ausência de configuração remota, o HTTP local usa SQLite; em hospedagem estática, os envios ficam indisponíveis. Uma falha remota não é convertida silenciosamente em gravação local.

## Consistência e proteção contra abuso

`wedding_reserve` bloqueia a linha do presente com `FOR UPDATE`; verifica quantidade livre e insere na mesma transação. A unicidade do request_id evita repetir um envio, e um índice impede reservas ativas repetidas do mesmo nome/telefone para o mesmo presente. A quantidade de recebidos só muda por ação administrativa após conferência.

O limite é persistido no PostgreSQL, com incrementos atômicos por hash HMAC e janela de minuto: dez tentativas de formulário por minuto, compartilhadas entre RSVP e reservas. Sem IP utilizável, a função usa um bucket conservador compartilhado. Os hashes ficam por cerca de dois minutos, com limpeza a cada novo envio. Nenhum IP bruto é salvo por esta aplicação. Confirmar na homologação como o gateway preenche o último elemento de `x-forwarded-for`; não aceitar um proxy que deixe o cliente escolher esse valor. Limites de borda/desafio antirrobô podem complementar essa proteção se o volume real exigir.

São aceitos no máximo 16 KiB por corpo, inclusive sem Content-Length. Dados são validados no handler e por constraints no banco; parâmetros SQL não são concatenados a partir da entrada de visitantes. Respostas de erro não repassam mensagens internas ou dados de outras pessoas.

## Consulta dos noivos

Usar o Table Editor/SQL Editor autenticado com as permissões administrativas do projeto. Nenhuma credencial administrativa ou sessão de login é criada no frontend nesta etapa. Restringir o acesso ao painel às pessoas responsáveis pelo evento.

`python manage.py export-sql` prepara o catálogo real para colar no SQL Editor. Para registrar entrega/pagamento conferido, chamar `public.wedding_finish_reservation(UUID_DA_RESERVA, 'received')`; para cancelar uma reserva em aberto, usar `'cancelled'`. Usar parâmetros/literais SQL corretos no painel; não expor essas operações em links públicos.

## Homologação remota obrigatória

Verificar presença, ausência, acompanhantes, consentimento recusado, campos inválidos, duplicata e falha de rede. Confirmar gravação pelo painel e invisibilidade das tabelas/funções usando a chave pública. Dois visitantes reservando simultaneamente a última unidade devem produzir um HTTP 201 e um 409; recarregar e abrir em outro dispositivo deve manter o estado. Conferir também idempotência, quantidade múltipla, cancelamento, recebimento manual, origem indevida, excesso de tentativas e privacidade dos erros.

Após o casamento, definir com o casal o prazo de retenção e excluir dados pessoais quando deixarem de ser necessários. Backups e exportações devem receber a mesma proteção das tabelas.

## Referências consultadas

- [RLS e grants](https://supabase.com/docs/guides/database/postgres/row-level-security).
- [Alteração de grants padrão em 2026](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically): os scripts concedem explicitamente privilégios ao backend.
- [Cabeçalhos de autorização](https://supabase.com/docs/guides/functions/auth-headers) e [configuração da função](https://supabase.com/docs/guides/functions/function-configuration).
- [Variáveis e secrets](https://supabase.com/docs/guides/functions/secrets).
- [Bloqueios de linha no PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html).
