export interface PaginationParams {
    page?: number;
    perPage?: number;
    sort?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        perPage: number;
        pageCount: number;
    };
}
