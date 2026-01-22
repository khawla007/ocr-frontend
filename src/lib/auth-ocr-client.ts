/**
 * Authenticated OCR Client Service
 *
 * Enhanced OCR client that includes user authentication for secure document processing.
 * Integrates with Supabase authentication and tracks user document history.
 */

import { supabase } from './supabase';
import { ocrClient, OCRResult, PassportOCRResult, HealthResponse } from './ocr-client';

export interface AuthOCRUploadResponse {
  success: boolean;
  message: string;
  file?: {
    originalName: string;
    filename: string;
    type: string;
    size: number;
    uploadedAt: string;
    userId: string;
    userEmail: string;
  };
  ocrProcessed: boolean;
  ocrData?: any;
}

export interface UserDocument {
  id: string;
  user_id: string;
  original_filename: string;
  stored_filename: string;
  file_type: string;
  file_size: number;
  document_type: string;
  ocr_processed: boolean;
  ocr_data: any;
  upload_ip: string;
  created_at: string;
  updated_at?: string;
}

export class AuthOCRClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = 'http://localhost:8001', timeout: number = 30000) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  /**
   * Get current authenticated user
   */
  private async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      throw new Error('User not authenticated');
    }
    return user;
  }

  /**
   * Get current session token
   */
  private async getSessionToken(): Promise<string> {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) {
      throw new Error('No active session');
    }
    return session.access_token;
  }

  /**
   * Upload and process document with authentication
   */
  async uploadDocument(file: File, documentType: string = 'document'): Promise<AuthOCRUploadResponse> {
    try {
      // Get authentication token
      const token = await this.getSessionToken();

      // Validate file
      const validation = ocrClient.validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      // Create FormData for upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', documentType);

      // Upload to authenticated API endpoint
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Upload failed: ${response.statusText}`);
      }

      return response.json();
    } catch (error) {
      console.error('Authenticated upload error:', error);
      throw error;
    }
  }

  /**
   * Get user's document history
   */
  async getUserDocuments(limit: number = 50, offset: number = 0): Promise<{
    documents: UserDocument[];
    count: number;
  }> {
    try {
      const user = await this.getCurrentUser();

      const { data: documents, error, count } = await supabase
        .from('documents')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        throw new Error(`Failed to fetch documents: ${error.message}`);
      }

      return {
        documents: documents || [],
        count: count || 0,
      };
    } catch (error) {
      console.error('Error fetching user documents:', error);
      throw error;
    }
  }

  /**
   * Get specific document details
   */
  async getDocument(documentId: string): Promise<UserDocument | null> {
    try {
      const user = await this.getCurrentUser();

      const { data: document, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', documentId)
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Document not found
        }
        throw new Error(`Failed to fetch document: ${error.message}`);
      }

      return document;
    } catch (error) {
      console.error('Error fetching document:', error);
      throw error;
    }
  }

  /**
   * Delete user document
   */
  async deleteDocument(documentId: string): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();

      // First get document details to delete file
      const { data: document, error: fetchError } = await supabase
        .from('documents')
        .select('stored_filename')
        .eq('id', documentId)
        .eq('user_id', user.id)
        .single();

      if (fetchError) {
        throw new Error(`Document not found: ${fetchError.message}`);
      }

      // Delete from database
      const { error: deleteError } = await supabase
        .from('documents')
        .delete()
        .eq('id', documentId)
        .eq('user_id', user.id);

      if (deleteError) {
        throw new Error(`Failed to delete document: ${deleteError.message}`);
      }

      // TODO: Delete actual file from filesystem (would need a backend endpoint for this)
      console.log(`Document ${documentId} deleted from database. File ${document.stored_filename} should be deleted from filesystem.`);

      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  /**
   * Update document metadata
   */
  async updateDocument(documentId: string, updates: Partial<{
    document_type: string;
    ocr_data: any;
    notes: string;
  }>): Promise<UserDocument> {
    try {
      const user = await this.getCurrentUser();

      const { data: document, error } = await supabase
        .from('documents')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', documentId)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update document: ${error.message}`);
      }

      return document;
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  }

  /**
   * Search user documents
   */
  async searchDocuments(query: string, limit: number = 20): Promise<UserDocument[]> {
    try {
      const user = await this.getCurrentUser();

      const { data: documents, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', user.id)
        .or(`original_filename.ilike.%${query}%,document_type.ilike.%${query}%`)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw new Error(`Search failed: ${error.message}`);
      }

      return documents || [];
    } catch (error) {
      console.error('Error searching documents:', error);
      throw error;
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    totalDocuments: number;
    totalSize: number;
    ocrProcessedCount: number;
    documentTypes: Record<string, number>;
  }> {
    try {
      const user = await this.getCurrentUser();

      // Get total count
      const { count: totalDocuments } = await supabase
        .from('documents')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      // Get total size and OCR processed count
      const { data: stats } = await supabase
        .from('documents')
        .select('file_size, ocr_processed, document_type')
        .eq('user_id', user.id);

      const totalSize = stats?.reduce((sum, doc) => sum + doc.file_size, 0) || 0;
      const ocrProcessedCount = stats?.filter(doc => doc.ocr_processed).length || 0;

      // Count by document type
      const documentTypes: Record<string, number> = {};
      stats?.forEach(doc => {
        documentTypes[doc.document_type] = (documentTypes[doc.document_type] || 0) + 1;
      });

      return {
        totalDocuments: totalDocuments || 0,
        totalSize,
        ocrProcessedCount,
        documentTypes,
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw error;
    }
  }

  /**
   * Check OCR service health
   */
  async checkServiceHealth(): Promise<HealthResponse> {
    return ocrClient.checkHealth();
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { valid: boolean; error?: string } {
    return ocrClient.validateFile(file);
  }
}

// Singleton instance for global use
export const authOCRClient = new AuthOCRClient();

// Hook for React components
export function useAuthOCRClient(): AuthOCRClient {
  return authOCRClient;
}

// Helper functions for React components
export async function uploadDocumentWithProgress(
  file: File,
  documentType: string = 'document',
  onProgress?: (progress: number) => void
): Promise<AuthOCRUploadResponse> {
  const client = new AuthOCRClient();

  try {
    onProgress?.(10);

    // Validate file
    const validation = client.validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    onProgress?.(30);

    // Upload and process
    const result = await client.uploadDocument(file, documentType);

    onProgress?.(100);

    return result;
  } catch (error) {
    onProgress?.(0);
    throw error;
  }
}