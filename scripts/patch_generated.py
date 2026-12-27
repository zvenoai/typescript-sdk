"""Исправления поверх кода генератора; запускает scripts/generate.sh.

Каждая замена обязана найти ровно ожидаемое число мест: если новая версия генератора
поменяла код, генерация падает, и исправление пересматривают, а не теряют молча.
"""
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
PATCHES = ROOT / "scripts/generated_patches"


def replace(path: str, old: str, new: str, count: int) -> None:
    file = SRC / path
    text = file.read_text()
    found = text.count(old)
    if found != count:
        sys.exit(f"{path}: expected {count} matches, found {found}: {old!r}")
    file.write_text(text.replace(old, new))


# Сгенерированный ключ повтора перекрывал ключ из заголовков клиента: он должен идти раньше них.
swapped = 0
for file in (SRC / "api").rglob("Client.ts"):
    text, found = re.subn(
        r"(this\._options\?\.headers),(\s*)getIdempotencyHeaders\(\)", r"getIdempotencyHeaders(),\2\1", file.read_text()
    )
    file.write_text(text)
    swapped += found
if swapped != 18:
    sys.exit(f"getIdempotencyHeaders: expected 18 matches, found {swapped}")

# Генератор считает концом потока любое событие, где встретилась подстрока [DONE],
# и обрывает ответ модели, которая написала её в тексте.
replace(
    "core/stream/Stream.ts",
    "dataValue.includes(this.streamTerminator)",
    "dataValue.trim() === this.streamTerminator",
    3,
)

shutil.copy(PATCHES / "restoreErrorStatus.ts", SRC / "core/fetcher/restoreErrorStatus.ts")
replace(
    "core/fetcher/Fetcher.ts",
    "return attemptResponse;",
    "return keepTimeoutUntilBodyRead ? restoreErrorStatus(attemptResponse) : attemptResponse;",
    1,
)
replace(
    "core/fetcher/Fetcher.ts",
    'import { requestWithRetries } from "./requestWithRetries.js";',
    'import { requestWithRetries } from "./requestWithRetries.js";\nimport { restoreErrorStatus } from "./restoreErrorStatus.js";',
    1,
)

# По User-Agent поддержка узнаёт SDK и версию. Браузеру своё имя не навязываем:
# CORS такой заголовок не пропускает.
version = json.loads((ROOT / "package.json").read_text())["version"]
replace(
    "BaseClient.ts",
    "        ...options,\n        logging:",
    "        ...options,\n        headers: withUserAgent(options?.headers),\n        logging:",
    1,
)
replace(
    "BaseClient.ts",
    'import * as core from "./core/index.js";\n',
    'import * as core from "./core/index.js";\n'
    'import { getUserAgent, RUNTIME } from "./core/runtime/index.js";\n',
    1,
)
replace(
    "BaseClient.ts",
    "export type AuthOption =",
    f'''const isServerRuntime = ["node", "bun", "deno"].includes(RUNTIME.type);

function withUserAgent(headers: BaseClientOptions["headers"]): BaseClientOptions["headers"] {{
    // null в заголовках вызывающего убирает заголовок SDK, поэтому их набор не трогаем.
    if (!isServerRuntime || Object.keys(headers ?? {{}}).some((name) => name.toLowerCase() === "user-agent")) {{
        return headers;
    }}
    return {{ "User-Agent": getUserAgent("zvenoai", "{version}"), ...headers }};
}}

export type AuthOption =''',
    1,
)

# Обрыв сети и битое событие посреди потока приходили голыми TypeError и SyntaxError: проверка
# на ZvenoAIError их пропускала. Отмена запроса остаётся AbortError, как в fetch.
replace(
    "core/stream/Stream.ts",
    """        if (this.eventDiscriminator != null) {
            yield* this.iterSseEvents();
        } else {
            yield* this.iterDataMessages();
        }
""",
    """        try {
            if (this.eventDiscriminator != null) {
                yield* this.iterSseEvents();
            } else {
                yield* this.iterDataMessages();
            }
        } catch (cause) {
            if (this.controller.signal.aborted || (cause as Error | undefined)?.name === "AbortError") {
                throw cause;
            }
            throw new ZvenoAIError({
                message: cause instanceof SyntaxError ? "Malformed stream event" : "Stream was interrupted",
                cause,
            });
        }
""",
    1,
)
replace(
    "core/stream/Stream.ts",
    'import { fromJson } from "../json.js";\n',
    'import { ZvenoAIError } from "../../errors/ZvenoAIError.js";\nimport { fromJson } from "../json.js";\n',
    1,
)
