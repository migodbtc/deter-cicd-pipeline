export type PaginatedResponse<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};

type QueryValue = string | number | boolean | null | undefined;

function buildQuery(params: Record<string, QueryValue>): string {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (value === null || value === undefined || value === '') {
            continue;
        }

        query.set(key, String(value));
    }

    const queryString = query.toString();

    return queryString ? `?${queryString}` : '';
}

export async function fetchDashPage<T>(
    path: string,
    params: Record<string, QueryValue> = {},
): Promise<PaginatedResponse<T>> {
    const response = await fetch(`${path}${buildQuery(params)}`, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
    });

    if (!response.ok) {
        const details = await readResponseError(response);

        throw new Error(details || `Failed to fetch ${path}: ${response.status}`);
    }

    return response.json() as Promise<PaginatedResponse<T>>;
}

export async function fetchDashAllPages<T>(
    path: string,
    params: Record<string, QueryValue> = {},
): Promise<T[]> {
    const perPage = Number(params.per_page ?? 100);
    let page = 1;
    const all: T[] = [];

    while (true) {
        const payload = await fetchDashPage<T>(path, {
            ...params,
            per_page: perPage,
            page,
        });

        all.push(...payload.data);

        if (payload.current_page >= payload.last_page) {
            break;
        }

        page += 1;
    }

    return all;
}

function getCsrfToken(): string {
    const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    return token ?? '';
}

function getXsrfCookieToken(): string {
    const cookie = document.cookie
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith('XSRF-TOKEN='));

    if (!cookie) {
        return '';
    }

    const raw = cookie.slice('XSRF-TOKEN='.length);

    try {
        return decodeURIComponent(raw);
    } catch {
        return raw;
    }
}

type MutationBody = Record<string, unknown> | FormData | undefined;

export async function mutateDashData<TResponse, TBody extends MutationBody = undefined>(
    path: string,
    method: 'POST' | 'PATCH',
    body?: TBody,
): Promise<TResponse> {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const csrfToken = getCsrfToken();
    const xsrfToken = getXsrfCookieToken();

    const response = await fetch(path, {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
            ...(xsrfToken ? { 'X-XSRF-TOKEN': xsrfToken } : {}),
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body
            ? isFormData
                ? body
                : JSON.stringify(body)
            : undefined,
    });

    if (!response.ok) {
        const details = await readResponseError(response);

        throw new Error(details || `Failed to mutate ${path}: ${response.status}`);
    }

    return response.json() as Promise<TResponse>;
}

async function readResponseError(response: Response): Promise<string> {
    const contentType = response.headers.get('content-type') ?? '';

    try {
        if (contentType.includes('application/json')) {
            const payload = (await response.json()) as {
                message?: string;
                errors?: Record<string, string[] | string>;
            };

            const fieldErrors = payload.errors
                ? Object.values(payload.errors)
                      .flatMap((value) => (Array.isArray(value) ? value : [value]))
                      .filter(Boolean)
                      .join(' ')
                : '';

            return [payload.message, fieldErrors].filter(Boolean).join(' ').trim();
        }

        const text = await response.text();

        return text.trim();
    } catch {
        return '';
    }
}
