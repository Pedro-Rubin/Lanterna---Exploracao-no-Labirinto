#!/usr/bin/env bash
# Uso: ./publicar.sh https://github.com/SEU_USUARIO/lanterna.git
# Cria o repositório (se ainda não existir), faz o commit e envia (push) para o GitHub.
set -e
cd "$(dirname "$0")"

URL="$1"
if [ -z "$URL" ] && ! git remote get-url origin >/dev/null 2>&1; then
  echo "Informe a URL do repositório: ./publicar.sh https://github.com/SEU_USUARIO/lanterna.git"
  exit 1
fi

[ -d .git ] || git init
git symbolic-ref HEAD refs/heads/main
git add . ':!publicar.sh'
git commit -m "Adiciona o jogo Lanterna" -m "Jogo de exploração em labirintos (HTML, CSS e JS puro): 10 fases, 5 personagens, 3 dificuldades, tabuleiro maior no computador, README e spritesheet dos personagens." || echo "Nada novo para commitar."

if [ -n "$URL" ]; then
  git remote remove origin 2>/dev/null || true
  git remote add origin "$URL"
fi
git push -u origin main
