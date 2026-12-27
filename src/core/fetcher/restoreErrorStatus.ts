/**
 * Долгий нестриминговый запрос API удерживает пробелами: через несколько секунд ожидания уходит
 * HTTP 200, и отказ после этого приходит телом ошибки с кодом внутри. Возвращаем ответу этот код,
 * чтобы он прошёл обычный путь ошибок и повторов, а не выглядел успешным.
 */
const ANTHROPIC_STATUS: Record<string, number> = {
    invalid_request_error: 400,
    authentication_error: 401,
    billing_error: 402,
    permission_error: 403,
    not_found_error: 404,
    request_too_large: 413,
    rate_limit_error: 429,
    api_error: 500,
    timeout_error: 504,
    overloaded_error: 529,
};

function errorStatus(body: unknown): number | undefined {
    if (typeof body !== "object" || body == null) {
        return undefined;
    }
    const { error, type } = body as { error?: { code?: unknown; type?: unknown } | null; type?: unknown };
    if (typeof error !== "object" || error == null) {
        return undefined;
    }
    if (type === "error") {
        return ANTHROPIC_STATUS[String(error.type)] ?? 500;
    }
    // У неуспешного ответа Responses код ошибки строковый: это результат, а не отказ запроса.
    const code = error.code;
    return typeof code === "number" && Number.isInteger(code) && code >= 400 && code <= 599 ? code : undefined;
}

export async function restoreErrorStatus(response: Response): Promise<Response> {
    if (response.status !== 200 || !response.headers.get("Content-Type")?.includes("application/json")) {
        return response;
    }
    const text = await response.text();
    if (/^\s*\{\s*"(error|type)"/.test(text)) {
        let status: number | undefined;
        try {
            status = errorStatus(JSON.parse(text));
        } catch {
            // Битый JSON разберёт и опишет основной путь.
        }
        if (status != null) {
            return new Response(text, { status, headers: response.headers });
        }
    }
    // Тело уже прочитано: повторное чтение отдаёт тот же текст.
    Object.defineProperty(response, "text", { value: async () => text });
    return response;
}
