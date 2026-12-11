export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp?: string;
}

export interface ApiMessageResponse {
  message: string;
  timestamp?: string;
}

export interface ApiSuccessResponse {
  success: boolean;
  message?: string;
}
