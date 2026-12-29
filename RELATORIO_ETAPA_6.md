# Etapa 6 — preparação para publicação

Data da revisão final: 28/10/2026. Situação: pacote local de revisão gerado; sem publicação.

## Implementado

- Preparador de arquivos públicos por lista de extensões e diretórios permitidos; saída nova em dist/ ou .data/, sem sobrescrever artefatos anteriores.
- Exclusão de banco, credenciais, scripts privados, SQL, testes, histórico e relatórios do pacote; verificação de formatos conhecidos de chaves privilegiadas nos scripts públicos.
- Configuração de metadados centralizada em config.js. Open Graph/Twitter inseridos no HTML gerado; favicon preservado. URLs absolutas de compartilhamento dependem da URL oficial.
- `_headers` com CSP e demais políticas, e robots.txt/noindex para revisão. Modo definitivo exige configuração básica e personalização concluídas.
- Documentação de arquitetura estática + Supabase, HTTPS, domínio, privacidade e procedimento de QR após definição da URL.

## Arquivos

`scripts/prepare_public.py`, `assets/scripts/config.js`, `.gitignore`, `tests/test_public.py`, `PUBLICACAO.md`, `README.md` e `GUIA_PERSONALIZACAO.md`. Artefato final desta revisão: `dist/revisao-2026-10-28/` (ignorado no Git). O pacote de 27/10 foi mantido como revisão anterior.

## Testes

Cinco testes do preparo/estrutura/preservação passaram na suíte consolidada. O pacote foi gerado com sucesso, sem arquivos privados, com metadados de revisão e fotos reais. O teste do modo produção recusou a configuração incompleta sem criar a saída. Um pacote existente não é sobrescrito.

O servidor Python não faz parte do pacote estático e não foi tratado como backend disponível na hospedagem. Cabeçalhos e CSP foram preparados, mas a aplicação efetiva depende do provedor e precisa ser homologada em navegador.

## Pendências e configurações do casal

URL oficial/domínio não definidos; nenhum canonical, og:url ou QR fictício foi criado. Faltam implantação e homologação Supabase, lista real, dados pessoais pendentes e revisão visual. O formato `_headers` foi documentado para provedor compatível; não foi contratado nem criado serviço.

Não houve publicação, alterações remotas ou custos. Próxima etapa: preencher os dados restantes e, mediante nova solicitação, implantar/homologar o backend e preparar a liberação definitiva.
