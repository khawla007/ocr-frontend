/**
 * OCR Client Service
 *
 * TypeScript client for communicating with the Python OCR service.
 * Handles file uploads, processing status, and error handling.
 */

import React from 'react'

export interface OCRResult {
  success: boolean;
  message: string;
  data?: {
    success: boolean;
    text_blocks: Array<{
      text: string;
      confidence: number;
      bounding_box: {
        top_left: number[];
        top_right: number[];
        bottom_right: number[];
        bottom_left: number[];
      };
    }>;
    full_text: string;
    confidence_scores: number[];
    average_confidence: number;
    processing_device: string;
  };
  processing_time_ms?: number;
  confidence_score?: number;
}

export interface PassportOCRResult {
  success: boolean;
  message: string;
  passport_data?: {
    document_type: string;
    document_number?: string;
    full_name?: string;
    surname?: string;
    given_names?: string;
    date_of_birth?: string;
    date_of_issue?: string;
    date_of_expiry?: string;
    place_of_birth?: string;
    nationality?: string;
    issuing_authority?: string;
    sex?: string;
  };
  ocr_text?: string;
  mrz_data?: {
    found: boolean;
    document_type: string;
    document_number?: string;
    nationality?: string;
    date_of_birth?: string;
    date_of_expiry?: string;
    sex?: string;
  };
  confidence_score?: number;
  processing_time_ms?: number;
  warnings?: string[];
}

export interface HealthResponse {
  status: string;
  service_name: string;
  version: string;
  gpu_available: boolean;
  processing_device: string;
  gpu_info?: any;
  timestamp: string;
}

export interface ServiceInfo {
  service: string;
  version: string;
  gpu_info: any;
  processor_info: any;
  supported_formats: Array<{
    format: string;
    extension: string;
    max_size: string;
  }>;
  max_file_size: string;
  endpoints: Record<string, string>;
}

export class OCRClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = 'http://localhost:8001', timeout: number = 30000) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  private async makeRequest(endpoint: string, options: RequestInit): Promise<Response> {
    const url = `${this.baseURL}${endpoint}`;

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }

      throw error;
    }
  }

  /**
   * Process any document using OCR
   */
  async processDocument(file: File): Promise<OCRResult> {
    const formData = new FormData();
    formData.append('file', file);

    const options: RequestInit = {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    };

    const response = await this.makeRequest('/ocr/process', options);
    return response.json();
  }

  /**
   * Process passport document with specialized field extraction
   */
  async processPassport(file: File): Promise<PassportOCRResult> {
    const formData = new FormData();
    formData.append('file', file);

    const options: RequestInit = {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    };

    const response = await this.makeRequest('/ocr/passport', options);
    return response.json();
  }

  /**
   * Process multiple documents in batch
   */
  async processBatch(files: File[]): Promise<{
    success: boolean;
    message: string;
    results: Array<{
      filename: string;
      success: boolean;
      data?: any;
      error?: string;
    }>;
    processing_time_ms: number;
  }> {
    if (files.length > 10) {
      throw new Error('Maximum 10 files allowed per batch');
    }

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const options: RequestInit = {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    };

    const response = await this.makeRequest('/ocr/batch', options);
    return response.json();
  }

  /**
   * Check service health
   */
  async checkHealth(): Promise<HealthResponse> {
    const response = await this.makeRequest('/health', { method: 'GET' });
    return response.json();
  }

  /**
   * Get service information and capabilities
   */
  async getServiceInfo(): Promise<ServiceInfo> {
    const response = await this.makeRequest('/info', { method: 'GET' });
    return response.json();
  }

  /**
   * Validate document quality before processing
   */
  async validateDocumentQuality(file: File, minConfidence: number = 0.7): Promise<{
    success: boolean;
    quality_score: number;
    is_suitable: boolean;
    recommendations: string[];
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const options: RequestInit = {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    };

    const response = await this.makeRequest(`/api/v1/validate-document?min_confidence=${minConfidence}`, options);
    return response.json();
  }

  /**
   * Get supported document formats
   */
  async getSupportedFormats(): Promise<{
    image_formats: Array<{
      format: string;
      extension: string;
      max_size: string;
    }>;
    document_types: string[];
  }> {
    const response = await this.makeRequest('/api/v1/supported-formats', { method: 'GET' });
    return response.json();
  }

  /**
   * Get performance statistics
   */
  async getPerformanceStats(): Promise<{
    avg_processing_time_ms: number;
    success_rate: number;
    total_processed: number;
    gpu_utilization: number;
    cpu_utilization: number;
  }> {
    const response = await this.makeRequest('/api/v1/performance-stats', { method: 'GET' });
    return response.json();
  }

  /**
   * Test connection to OCR service
   */
  async testConnection(): Promise<{ connected: boolean; message: string; health?: HealthResponse }> {
    try {
      const health = await this.checkHealth();
      return {
        connected: true,
        message: 'Successfully connected to OCR service',
        health
      };
    } catch (error) {
      return {
        connected: false,
        message: `Failed to connect to OCR service: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { valid: false, error: 'File size exceeds 10MB limit' };
    }

    // Check file type
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/bmp',
      'image/tiff'
    ];

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Unsupported file type. Please upload an image file.' };
    }

    return { valid: true };
  }
}

// Singleton instance for global use
export const ocrClient = new OCRClient();

// Hook for React components
export function useOCRClient(baseURL?: string): OCRClient {
  const [client] = React.useState(() => new OCRClient(baseURL));
  return client;
}

// Types for React integration
export interface OCRProcessingState {
  processing: boolean;
  progress: number;
  error?: string;
  result?: OCRResult | PassportOCRResult;
}

export interface OCRProcessingOptions {
  onProgress?: (progress: number) => void;
  onComplete?: (result: OCRResult | PassportOCRResult) => void;
  onError?: (error: string) => void;
}

export async function processFileWithProgress(
  file: File,
  client: OCRClient,
  options: OCRProcessingOptions = {}
): Promise<OCRResult | PassportOCRResult> {
  try {
    options.onProgress?.(10);

    // Validate file
    const validation = client.validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    options.onProgress?.(30);

    // Determine processing type based on file name or user preference
    const isPassport = file.name.toLowerCase().includes('passport') ||
      file.name.toLowerCase().includes('pass');

    options.onProgress?.(50);

    // Process file
    let result: OCRResult | PassportOCRResult;
    if (isPassport) {
      result = await client.processPassport(file);
    } else {
      result = await client.processDocument(file);
    }

    options.onProgress?.(90);

    if (result.success) {
      options.onProgress?.(100);
      options.onComplete?.(result);
    } else {
      throw new Error(result.message);
    }

    return result;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    options.onError?.(errorMessage);
    throw error;
  }
}