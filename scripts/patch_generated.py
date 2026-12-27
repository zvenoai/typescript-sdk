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

# Класс исключения зависел от списка ошибок метода и от формата тела: неверный ключ в credits.get
# и страница 502 от прокси давали общий ZvenoAIError вместо UnauthorizedError и BadGatewayError.
shutil.copy(PATCHES / "errorForStatus.ts", SRC / "errors/errorForStatus.ts")
mapped = 0
for file in (SRC / "api").rglob("Client.ts"):
    text, found = re.subn(
        r"new errors\.ZvenoAIError\(\{\s*statusCode: _response\.error\.statusCode,\s*body: _response\.error\.body,"
        r"\s*rawResponse: _response\.rawResponse,?\s*\}\)",
        "errorForStatus(_response.error.statusCode, _response.error.body, _response.rawResponse)",
        file.read_text(),
    )
    if not found:
        continue
    text = re.sub(
        r'^import \{ handleNonStatusCodeError \} from "(.*)handleNonStatusCodeError\.js";\n',
        r'import { errorForStatus } from "\1errorForStatus.js";\n\g<0>',
        text,
        count=1,
        flags=re.M,
    )
    file.write_text(text)
    mapped += found
if mapped == 0:
    sys.exit("API exceptions: nothing to change")
fallback = SRC / "errors/handleNonStatusCodeError.ts"
text, found = re.subn(
    r"new errors\.ZvenoAIError\(\{\s*statusCode: error\.statusCode,\s*body: error\.rawBody,\s*rawResponse: rawResponse,?\s*\}\)",
    "errorForStatus(error.statusCode, error.rawBody, rawResponse)",
    fallback.read_text(),
)
if found != 1:
    sys.exit(f"handleNonStatusCodeError: expected 1 match, found {found}")
fallback.write_text(text)
replace(
    "errors/handleNonStatusCodeError.ts",
    'import * as errors from "./index.js";\n',
    'import { errorForStatus } from "./errorForStatus.js";\nimport * as errors from "./index.js";\n',
    1,
)

# Страница HTML с кодом 200 (например, от прокси) возвращалась как результат {"ok": false, ...},
# а пустое тело как undefined. Методов без ответа в API нет, поэтому не JSON всегда ошибка.
fetcher = SRC / "core/fetcher/Fetcher.ts"
text, found = re.subn(
    r"( +)// Only a body the server labelled as JSON is an error here[^\n]*\n\s*if \(\s*isResponseBodyError\(body\) &&\s*"
    r'body\.error\.reason === "non-json" &&\s*isJsonContentType\(response\.headers\.get\("Content-Type"\)\)\s*\) \{',
    r"\1if (body === undefined) {\n"
    r"\1    return {\n"
    r"\1        ok: false,\n"
    r'\1        error: { reason: "non-json", statusCode: response.status, rawBody: "" },\n'
    r"\1        rawResponse: toRawResponse(response),\n"
    r"\1    };\n"
    r"\1}\n"
    r"\1if (isResponseBodyError(body)) {",
    fetcher.read_text(),
)
if found != 1:
    sys.exit(f"response body check: expected 1 match, found {found}")
text, found = re.subn(r"function isJsonContentType\(.*?\n\}\n\n", "", text, flags=re.S)
if found != 1:
    sys.exit(f"isJsonContentType: expected 1 match, found {found}")
fetcher.write_text(text)
