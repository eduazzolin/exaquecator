---
name: deploy
description: >-
  Executa o fluxo padronizado de publicação e deploy contínuo do Enxaquecator na branch main,
  garantindo versionamento semântico sincronizado, validação de build local e push para o CI/CD.
---

# Skill de Publicação e Deploy — Enxaquecator

Esta skill define o procedimento oficial para publicar alterações na branch `main` do projeto Enxaquecator.

## Regras Obrigatórias do Projeto

1. **Versionamento Contínuo**: A cada novo push/deploy, aumente a versão patch (ex: `1.0.13` -> `1.0.14`) mantendo sincronizados:
   - `package.json` (`"version"`)
   - `src/utils/constants.ts` (`APP_VERSION`)
2. **Proibição de Deploy Manual**: **NUNCA** execute `npm run deploy` ou comandos manuais do Firebase Hosting localmente. O deploy é feito exclusivamente de forma automática pelo GitHub Actions em `.github/workflows/firebase-hosting-merge.yml`.
3. **Validação Prévia**: Sempre execute e valide localmente o build com `npm run build` antes de realizar o push.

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
O GitHub Actions detectará o push na `main`, executará o workflow de CI/CD e publicará automaticamente a nova versão no Firebase Hosting.
