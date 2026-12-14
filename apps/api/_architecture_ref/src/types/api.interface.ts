export interface ValidationErrorItem {
    field: string;
    message: string;
}

export interface PaginationMeta {
    total_items: number;
    total_pages: number;
    current_page: number;
    items_per_page: number;
    has_next_page: boolean;
    has_prev_page: boolean;
}

export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    errors?: ValidationErrorItem[];
}

export interface PaginatedApiResponse<T = any> extends ApiResponse<T[]> {
    meta: PaginationMeta;
}
