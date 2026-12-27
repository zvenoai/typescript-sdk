# AGENTS.md

Инструкции для агентов (Claude Code, Codex) в репозитории ZvenoAI SDK для TypeScript.

## Что это

Публичный SDK ZvenoAI, сгенерированный [Fern](https://buildwithfern.com) из OpenAPI-спецификации. Устроен по образцу официальных SDK крупных AI-шлюзов: один клиент `ZvenoAIClient`, группы методов по ресурсам (`chat`, `responses`, `models`, `key`, ...), типы на каждый запрос и ответ.

## Генерированный и ручной код

- `src/**` — сгенерирован. Не редактировать руками: правка теряется при следующей генерации. Ошибку в типах чинить в спеке API (репозиторий контракта ZvenoAI) или временно в `fern/openapi-overrides.yml`.
- `fern/openapi.yml` — публичная часть спеки API, только методы `/v1`. Обновляется `scripts/extract_spec.py` из полной спеки.
- `fern/openapi-overrides.yml` — имена групп и методов SDK, стриминг, временные исправления схем.
- `scripts/patch_generated.py` и `scripts/generated_patches/` — исправления самого генератора, накладываются после генерации. Если замена не нашла своё место, генерация падает: проверь, исправлен ли дефект в новой версии генератора.
- Руками: `tests/custom/`, `scripts/`, `examples/`, README, CHANGELOG, `.github/`.

## Правила

- Репозиторий публичный. Не упоминать внутренние сервисы, поставщиков моделей за API, ключи, адреса и данные клиентов.
- Каждая правка поведения (overrides, настройки генератора) — со сценарным тестом в `tests/custom/` на мок-сервере. Живые запросы к API в тестах запрещены.
- Денежные поля остаются decimal-строками, как их отдаёт API.
- README на русском и английском меняются вместе.

## Команды

```bash
npm ci
npm run typecheck && npm test && npm run build
scripts/generate.sh [path/to/full/openapi.yaml]   # Docker + fern CLI; в CI это делает workflow Generate SDK
```

## Версии

semver. Версия в `package.json`. Тег `vX.Y.Z` на коммит из `main` публикует пакет в npm через CI.
