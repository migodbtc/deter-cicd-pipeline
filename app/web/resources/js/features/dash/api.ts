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
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch ${path}: ${response.status}`);
    }

    return response.json() as Promise<PaginatedResponse<T>>;
}

function getCsrfToken(): string {
    const token = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    return token ?? '';
}

type MutationBody = Record<string, unknown> | FormData | undefined;

export async function mutateDashData<TResponse, TBody extends MutationBody = undefined>(
    path: string,
    method: 'POST' | 'PATCH',
    body?: TBody,
): Promise<TResponse> {
    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

    const response = await fetch(path, {
        method,
        headers: {
            Accept: 'application/json',
            'X-CSRF-TOKEN': getCsrfToken(),
            'X-Requested-With': 'XMLHttpRequest',
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body
            ? isFormData
                ? body
                : JSON.stringify(body)
            : undefined,
    });

    if (!response.ok) {
        throw new Error(`Failed to mutate ${path}: ${response.status}`);
    }

    return response.json() as Promise<TResponse>;
}
