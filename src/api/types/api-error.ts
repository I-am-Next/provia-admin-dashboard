export interface ApiErrorResponse {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;

  code?: string;
  message?: string;
  timestamp?: string;
  path?: string;
  correlationId?: string;

  errors?: Record<string, string[]>;
}

export interface ApiErrorDetails {
  message: string;
  status?: number;
  code?: string;
  correlationId?: string;
  timestamp?: string;
  path?: string;
  validationErrors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly correlationId?: string;
  readonly timestamp?: string;
  readonly path?: string;
  readonly validationErrors?: Record<string, string[]>;

  constructor(details: ApiErrorDetails) {
    super(details.message);

    this.name = "ApiError";
    this.status = details.status;
    this.code = details.code;
    this.correlationId = details.correlationId;
    this.timestamp = details.timestamp;
    this.path = details.path;
    this.validationErrors = details.validationErrors;

    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
