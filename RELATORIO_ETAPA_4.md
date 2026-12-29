# Etapa 4 — integração Supabase preparada

Data da revisão final: 28/10/2026. Situação: implementação local preparada; implantação e homologação remotas pendentes.

## Implementado

- RSVP remoto encaminhado à Edge Function `wedding-api`, preservando o payload, presença, ausência, acompanhantes, consentimento e mensagens de duplicidade/erro.
- Handler sem dependências com validação, limite de corpo, origem exata, chave pública, erros sem detalhes privados e controle persistido de tentativas.
- SQL para presentes, reservas, quantidades, datas e limite de frequência; função transacional com bloqueio de linha, idempotência e capacidade; funções administrativas para catálogo e recebimento/cancelamento.
- RLS em todas as tabelas, revogação do acesso direto de visitantes e das funções. Credencial privilegiada somente no runtime; nenhuma operação administrativa pública.
- Scripts de verificação com rollback e documentação para instalação nova ou adaptação do RSVP anterior. Grants explícitos para service_role, compatíveis com a alteração de privilégios padrão documentada em 2026.

## Arquivos modificados/criados

`supabase/setup.sql`, `supabase/reservations.sql`, `supabase/verify.sql`, `supabase/config.toml`, `supabase/functions/wedding-api/index.js`, `supabase/functions/.env.example`, `assets/scripts/app.js`, `assets/scripts/config.js`, `.gitignore`, `tests/edge_harness.js`, `tests/run_personalization.mjs`, `tests/test_public.py`, `SUPABASE.md` e `README.md`.

## Testes

32 verificações do handler real passaram com HTTP, banco e criptografia simulados: origem/chave, validação, corpo, limite, catálogo, sucesso, ausência, duplicidade e conflito de estoque. O consumidor remoto e seu payload também foram exercitados no harness da interface. A revisão estática verificou RLS, grants, funções invoker e uso da Edge Function.

Esses testes não executam PostgreSQL, Deno ou chamadas ao Supabase. Não se afirma que RLS, SQL, concorrência ou gravação remota foram homologados. O runtime/CLI necessários não estão instalados neste ambiente e o config.js continua sem URL/chave.

## Bloqueios e informações necessárias

Faltam projeto Supabase identificado/configurado, implantação revisada dos scripts e função e secrets descritos em SUPABASE.md. Nenhuma alteração remota foi executada, nenhum serviço foi criado e nenhuma chave privilegiada foi colocada no frontend.

A validação do gateway/proxy e dos limites deve fazer parte da homologação remota, inclusive tentativas simultâneas e consulta usando uma chave pública. As etapas independentes de testes e preparo de publicação prosseguiram.
