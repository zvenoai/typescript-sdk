#!/usr/bin/env bash
# Перегенерирует SDK из OpenAPI-спеки ZvenoAI.
#   scripts/generate.sh [path/to/full/openapi.yaml]
# С аргументом сначала обновляет fern/openapi.yml из полной спеки api (только /v1).
# Нужны Docker и fern CLI (npm i -g fern-api).
set -euo pipefail
cd "$(dirname "$0")/.."
if [ $# -ge 1 ]; then python3 -I scripts/extract_spec.py "$1" fern/openapi.yml; fi
rm -rf build/typescript
fern generate --local --group typescript --force --version "$(node -p "require('./package.json').version")"
if [ -f build/typescript/reference.md ]; then mv build/typescript/reference.md REFERENCE.md; fi
rm -f build/typescript/README.md build/typescript/CONTRIBUTING.md
python3 -I scripts/patch_generated.py build/typescript
rm -rf src && mv build/typescript src
rm -rf build
