---
name: deploy
description: >-
  Executa o fluxo padronizado de publicação e deploy contínuo do Enxaquecator na branch main,
  garantindo versionamento semântico sincronizado, validação de build local, push para o CI/CD,
  acompanhamento em tempo real do GitHub Actions e correção automática em caso de falha.
---

# Skill de Publicação e Deploy — Enxaquecator

Esta skill define o procedimento oficial para publicar alterações na branch `main` do projeto Enxaquecator.

## Regras Obrigatórias do Projeto

1. **Versionamento Contínuo**: A cada novo push/deploy, aumente a versão patch (ex: `1.0.13` -> `1.0.14`) mantendo sincronizados:
   - `package.json` (`"version"`)
   - `src/utils/constants.ts` (`APP_VERSION`)
2. **Proibição de Deploy Manual**: **NUNCA** execute `npm run deploy` ou comandos manuais do Firebase Hosting localmente. O deploy é feito exclusivamente de forma automática pelo GitHub Actions em `.github/workflows/firebase-hosting-merge.yml`.
3. **Validação Prévia**: Sempre execute e valide localmente o build com `npm run build` antes de realizar o push.
4. **Acompanhamento e Autocorreção Obrigatórios do GitHub Actions**: O fluxo de deploy **só é considerado concluído** quando o workflow do GitHub Actions terminar com `success`. Nunca encerre a tarefa apenas no `git push`; acompanhe a execução via `gh` CLI e, se houver falha, diagnostique os logs, corrija a causa raiz e publique novamente até o deploy passar.

---

## Procedimento Passo a Passo

### 1. Incrementar a Versão
Aumente o número de versão em:
- `package.json`
- `src/utils/constants.ts`

### 2. Validar o Build Local
Execute a compilação completa para verificar se não há erros de tipagem TypeScript ou de bundling:
```powershell
npm run build
```
Certifique-se de que o comando terminou com código 0.

### 3. Verificar o Status do Git
Confira quais arquivos foram modificados:
```powershell
git status
```

### 4. Criar o Commit
Adicione os arquivos e faça o commit com mensagem clara e em português:
```powershell
git add .
git commit -m "feat/fix: <resumo das alterações> (vX.X.X)"
```

### 5. Publicar na Branch `main`
Envie as alterações para o repositório remoto:
```powershell
git push origin main
```

### 6. Acompanhar o GitHub Actions até Concluir
Logo após o push, identifique a execução recém-iniciada e acompanhe-a até o fim verificando o código de saída:
```powershell
Start-Sleep -Seconds 3
$runId = (gh run list --branch main --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch $runId --exit-status
```
- Se retornar código `0` (`✓ build_and_deploy`), confirme o sucesso do deploy ao usuário.
- Se retornar erro (código diferente de `0`), siga imediatamente para o **Passo 7**.

### 7. Diagnosticar e Corrigir Falhas nos Actions (Loop de Autocorreção)
Caso o workflow falhe em qualquer etapa (checkout, instalação, build ou deploy no Firebase Hosting):
1. Inspecione os logs detalhados da falha:
   ```powershell
   gh run view $runId --log-failed
   ```
2. Identifique e corrija a causa raiz no código, nas configurações ou no workflow (`.github/workflows/firebase-hosting-merge.yml`), respeitando sempre a regra de nunca fazer deploy manual local.
3. Caso a falha seja externa e exija ação exclusiva no painel do provedor (ex.: revogação/expiração de secret que não pode ser resolvida via código/workflow), reporte claramente o diagnóstico exato ao usuário.
4. Para todas as falhas corrigíveis no repositório, repita o ciclo completo (**Passo 1 ao Passo 6** — incrementando a versão, validando `npm run build`, fazendo commit/push e monitorando com `gh run watch`) até que a execução no GitHub Actions conclua com sucesso.
