import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import EnhancedPassportOCR from '../EnhancedPassportOCR';

// Mock fetch
global.fetch = jest.fn();

// Mock file URLs
global.URL.createObjectURL = jest.fn(() => 'mock-preview-url');
global.URL.revokeObjectURL = jest.fn();

describe('EnhancedPassportOCR', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  test('displays enhanced OCR results with confidence scores', async () => {
    const mockOnOCRComplete = jest.fn();
    const mockResponse = {
      success: true,
      extracted_fields: {
        full_name: 'John Doe',
        passport_number: 'P12345678',
        date_of_birth: '1990-01-01'
      },
      confidence_scores: {
        full_name: 0.92,
        passport_number: 0.98,
        date_of_birth: 0.95
      },
      field_sources: {
        full_name: 'mrz',
        passport_number: 'mrz',
        date_of_birth: 'mrz'
      },
      mrz_data: {
        success: true,
        confidence: 0.95
      },
      quality_metrics: {
        overall_confidence: 0.95,
        fields_extracted: 3,
        mrz_available: true,
        validation_successful: true
      },
      processing_time_seconds: 2.3
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    });

    render(<EnhancedPassportOCR onOCRComplete={mockOnOCRComplete} />);
    
    const fileInput = screen.getByLabelText(/upload passport image/i);
    const file = new File(['test'], 'passport.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('98%')).toBeInTheDocument(); // passport_number confidence
      
      // Look for overall confidence specifically
      expect(screen.getByText('Overall Confidence:')).toBeInTheDocument();
      const confidenceElements = screen.getAllByText('95%');
      expect(confidenceElements).toHaveLength(2); // One for overall, one for date_of_birth
    });
  });

  test('handles OCR errors gracefully', async () => {
    const mockOnOCRComplete = jest.fn();
    const mockOnError = jest.fn();

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ success: false, error: 'OCR processing failed' })
    });

    render(<EnhancedPassportOCR onOCRComplete={mockOnOCRComplete} onError={mockOnError} />);
    
    const fileInput = screen.getByLabelText(/upload passport image/i);
    const file = new File(['test'], 'passport.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('OCR processing failed');
    });
  });

  test('validates file type and size', async () => {
    const mockOnOCRComplete = jest.fn();
    const mockOnError = jest.fn();

    render(<EnhancedPassportOCR onOCRComplete={mockOnOCRComplete} onError={mockOnError} />);
    
    const fileInput = screen.getByLabelText(/upload passport image/i);
    
    // Test invalid file type
    const invalidFile = new File(['test'], 'document.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [invalidFile] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Please upload an image file');
    });

    // Test file size too large
    mockOnError.mockClear();
    const largeFile = new File(['x'.repeat(11 * 1024 * 1024)], 'large.jpg', { type: 'image/jpeg' });
    fireEvent.change(fileInput, { target: { files: [largeFile] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('File size must be less than 10MB');
    });
  });

  test('shows processing status during OCR', async () => {
    const mockOnOCRComplete = jest.fn();
    
    // Mock a delayed response
    (fetch as jest.Mock).mockImplementationOnce(() => 
      new Promise(resolve => {
        setTimeout(() => {
          resolve({
            ok: true,
            json: async () => ({
              success: true,
              extracted_fields: { full_name: 'John Doe' },
              confidence_scores: { full_name: 0.92 },
              field_sources: { full_name: 'mrz' },
              mrz_data: { success: true, confidence: 0.95 },
              quality_metrics: {
                overall_confidence: 0.92,
                fields_extracted: 1,
                mrz_available: true,
                validation_successful: true
              },
              processing_time_seconds: 1.5
            })
          });
        }, 100);
      })
    );

    render(<EnhancedPassportOCR onOCRComplete={mockOnOCRComplete} />);
    
    const fileInput = screen.getByLabelText(/upload passport image/i);
    const file = new File(['test'], 'passport.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Check processing status is shown
    expect(screen.getByText('Enhanced OCR processing with multi-engine validation...')).toBeInTheDocument();
  });

  test('displays warnings for low confidence fields', async () => {
    const mockOnOCRComplete = jest.fn();
    const mockResponse = {
      success: true,
      extracted_fields: {
        full_name: 'John Doe',
        passport_number: 'P12345678'
      },
      confidence_scores: {
        full_name: 0.65, // Low confidence
        passport_number: 0.95
      },
      field_sources: {
        full_name: 'ocr',
        passport_number: 'mrz'
      },
      mrz_data: {
        success: true,
        confidence: 0.90
      },
      quality_metrics: {
        overall_confidence: 0.80,
        fields_extracted: 2,
        mrz_available: true,
        validation_successful: true
      },
      processing_time_seconds: 1.8,
      warnings: [
        'Low confidence for full_name: 0.65',
        'Consider manual review for low confidence fields'
      ]
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse
    });

    render(<EnhancedPassportOCR onOCRComplete={mockOnOCRComplete} />);
    
    const fileInput = screen.getByLabelText(/upload passport image/i);
    const file = new File(['test'], 'passport.jpg', { type: 'image/jpeg' });
    
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Warnings')).toBeInTheDocument();
      expect(screen.getByText('Low confidence for full_name: 0.65')).toBeInTheDocument();
    });
  });
});