// ============================================
// API RESPONSE HELPER
// ============================================

interface ApiResponseData {
  success: boolean;
  message: string;
  data?: unknown;
}

export class ApiResponse {
  /**
   * Create a success response
   * 
   * @param message - Success message
   * @param data - Optional data to include in response
   * @returns Formatted success response object
   */
  static success(message: string, data?: unknown): ApiResponseData {
    return {
      success: true,
      message,
      ...(data !== undefined && { data }),
    };
  }

  /**
   * Create an error response
   * 
   * @param message - Error message
   * @param data - Optional data to include in response
   * @returns Formatted error response object
   */
  static error(message: string, data?: unknown): ApiResponseData {
    return {
      success: false,
      message,
      ...(data !== undefined && { data }),
    };
  }
}
