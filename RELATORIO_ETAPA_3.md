# Etapa 3 — presentes e reservas persistentes

Data da revisão final: 28/10/2026.

## Implementado

- Catálogo real separado dos exemplos, com IDs estáveis, imagens, descrições, preço opcional em centavos, tipo tradicional/simbólico e quantidade configurável.
- API local de catálogo e reservas com SQLite, validação no servidor, origem restrita, limite de tentativas, consentimento e proteção de dados pessoais.
- Verificação de estoque e inserção na mesma transação. Duas reservas para a última unidade não ultrapassam a capacidade.
- Reenvio idempotente, tratamento de duplicatas e recarga da disponibilidade a partir do banco. Reserva cancelada não volta a ser confirmada por reenvio antigo.
- Janela acessível com campos mínimos, estados de envio/erro/sucesso, foco, Escape e recuperação após falha de rede. Sucesso depende da resposta estruturada do servidor.
- Consulta administrativa somente por comando privado local; recebimento e cancelamento de reservas em aberto. Nenhuma API pública lista nomes/telefones ou altera reservas.
- Pix preservado, com chave, recebedor e valor sugerido preparados. O cartão pode usar valor próprio, sugerido ou contribuição livre. Nenhuma reserva/cópia de chave confirma pagamento.

## Arquivos modificados/criados

`gifts_backend.py`, `manage.py`, `server.py`, `assets/scripts/gifts.js`, `assets/scripts/app.js`, `assets/scripts/config.js`, `index.html`, `style.css`, `tests/test_gifts.py`, `tests/personalization_harness.js`, `tests/run_personalization.mjs`, `RESERVAS.md`, `README.md` e `GUIA_PERSONALIZACAO.md`.

## Testes

Os oito testes de presentes passaram: concorrência por uma unidade, múltiplas quantidades, idempotência/duplicidade, persistência após reiniciar, privacidade/administração, cancelamento/sincronização, validação/origem/limite e bloqueio de importação demonstrativa. Os seis testes originais também passaram. O JavaScript real foi exercitado com DOM e transporte simulados; a integração UI com navegador permanece pendente.

## Problemas, pendências e configurações do casal

A lista real não foi fornecida. `giftCatalog.demo=true`, `items=[]`; os exemplos não foram inseridos no banco nem recebem reservas reais. Para ativar, cadastrar os itens reais no config.js e sincronizar conforme RESERVAS.md. A chave Pix e o recebedor seguem pendentes. Quantidades de recebidos só devem ser alteradas após conferência efetiva.

Próxima etapa: implantar e homologar o backend remoto preparado na Etapa 4, quando houver projeto e credenciais.
