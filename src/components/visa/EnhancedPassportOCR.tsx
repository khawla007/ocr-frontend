import React, { useState, useCallback } from 'react';
import { Upload, AlertCircle, CheckCircle, Info, X, FileText } from 'lucide-react';

// Define OCR data interface
interface OCRData {
  success: boolean;
  data: Record<string, any>;
  confidence: number;
  processingTime?: number;
  metadata?: {
    enhanced?: boolean;
    mrzAvailable?: boolean;
    fieldSources?: Record<string, string>;
    warnings?: string[];
  };
  file?: File;
}

interface EnhancedPassportOCRProps {
  onOCRComplete: (data: OCRData[]) => void;
  onError?: (error: string) => void;
}

interface MergedResult {
  merged_data: Record<string, {
    value: string;
    confidence: number;
    source_image: number;
    source_method: string;
  }>;
  quality_metrics: {
    overall_confidence: number;
    total_fields: number;
    images_processed: number;
    mrz_found: boolean;
  };
  warnings: string[];
  processing_time: number;
}

interface UploadedFile {
  file: File;
  preview: string;
  processing: boolean;
  error: string | null;
}

const EnhancedPassportOCR: React.FC<EnhancedPassportOCRProps> = ({
  onOCRComplete,
  onError
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [mergedResult, setMergedResult] = useState<MergedResult | null>(null);

  // Dynamic OCR service URL - uses current window's hostname
  const getOcrServiceUrl = () => {
    if (typeof window === 'undefined') return 'http://localhost:8001';
    const hostname = window.location.hostname;
    return `http://${hostname}:8001`;
  };

  const handleFilesUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    // Check what we're adding
    const pdfCount = selectedFiles.filter(f => f.type === 'application/pdf').length;
    const imageCount = selectedFiles.filter(f => f.type.startsWith('image/')).length;

    // Check existing files
    const existingPdfs = uploadedFiles.filter(f => f.file.type === 'application/pdf').length;
    const existingImages = uploadedFiles.filter(f => f.file.type.startsWith('image/')).length;

    // Validate: max 2 images or 1 PDF total
    if (existingPdfs + pdfCount > 1) {
      onError?.('Only 1 PDF allowed total');
      return;
    }

    if (existingImages + imageCount > 2) {
      onError?.('Maximum 2 images allowed');
      return;
    }

    // Can't mix PDF with images
    if ((existingPdfs > 0 || pdfCount > 0) && (existingImages > 0 || imageCount > 0)) {
      onError?.('Cannot mix PDF with images. Upload either images or a PDF.');
      return;
    }

    // Validate file sizes
    for (const file of selectedFiles) {
      if (file.size > 10 * 1024 * 1024) {
        onError?.(`File ${file.name} is too large. Max 10MB.`);
        return;
      }
    }

    // Create uploaded files with previews and ADD to existing (not replace)
    const newFiles: UploadedFile[] = selectedFiles.map(file => ({
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
      processing: false,
      error: null
    }));

    // Append new files to existing ones
    setUploadedFiles(prev => [...prev, ...newFiles]);
    setScanComplete(false);
    setMergedResult(null);
  }, [uploadedFiles, onError]);

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    setScanComplete(false);
    setMergedResult(null);
  };

  const handleScan = async () => {
    if (uploadedFiles.length === 0) return;

    setIsScanning(true);
    setScanComplete(false);

    // Set processing state for all files
    setUploadedFiles(prev => prev.map(f => ({ ...f, processing: true, error: null })));

    try {
      // Use smart merge endpoint - processes all images and merges results
      const formData = new FormData();

      uploadedFiles.forEach(uploadedFile => {
        formData.append('files', uploadedFile.file);
      });

      formData.append('use_validation', 'true');

      const response = await fetch(`${getOcrServiceUrl()}/api/v1/smart-merge-passport`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('=== OCR API Response ===', data);

      if (!response.ok || !data.success) {
        throw new Error(data.detail || data.message || 'OCR processing failed');
      }

      // Update all files as processed
      setUploadedFiles(prev => prev.map(f => ({ ...f, processing: false })));

      // Store merged result for display
      setMergedResult({
        merged_data: data.merged_data || {},
        quality_metrics: data.quality_metrics || {},
        warnings: data.warnings || [],
        processing_time: data.processing_time
      });

      setIsScanning(false);
      setScanComplete(true);

      // Convert merged data to OCR format for callback
      const extractedFields: Record<string, any> = {};
      const fieldSources: Record<string, string> = {};

      Object.entries(data.merged_data || {}).forEach(([key, value]: [string, any]) => {
        extractedFields[key] = value.value;
        fieldSources[key] = value.source_method;
      });

      console.log('=== Extracted Fields for Form ===', extractedFields);

      // Return as single merged result
      const ocrData: OCRData[] = [{
        success: true,
        data: extractedFields,
        confidence: data.quality_metrics?.overall_confidence || 0,
        processingTime: data.processing_time,
        metadata: {
          enhanced: true,
          mrzAvailable: data.quality_metrics?.mrz_found || false,
          fieldSources: fieldSources,
          warnings: data.warnings || []
        },
        file: uploadedFiles[0]?.file
      }];

      console.log('=== Calling onOCRComplete with ===', ocrData);

      // Save to localStorage for /visa-application/page.tsx to read
      // Format expected: {front: {fields: {...}}, processingComplete: true}
      const passportDataForLocalStorage = {
        front: {
          fields: extractedFields,  // The merged fields from smart-merge API
          confidences: data.merged_data || {}  // Add confidence scores for each field
        },
        processingComplete: true
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('passportOCRData', JSON.stringify(passportDataForLocalStorage));
        console.log('=== Saved to localStorage ===', passportDataForLocalStorage);
      }

      onOCRComplete(ocrData);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Processing failed';
      setUploadedFiles(prev => prev.map(f => ({ ...f, processing: false, error: errorMessage })));
      setIsScanning(false);
      onError?.(errorMessage);
    }
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3" />
        <div className="flex items-center justify-center gap-4">
          <label className="cursor-pointer">
            <span className="text-base font-medium text-gray-900 hover:text-blue-600">
              {uploadedFiles.length === 0 ? 'Upload Passport Documents' : 'Add More Files'}
            </span>
            <input
              type="file"
              className="hidden"
              accept="image/*,application/pdf"
              multiple
              onChange={handleFilesUpload}
              disabled={isScanning}
            />
          </label>
          {uploadedFiles.length > 0 && !isScanning && (
            <button
              onClick={() => {
                setUploadedFiles([]);
                setScanComplete(false);
                setMergedResult(null);
              }}
              className="text-sm text-red-600 hover:text-red-700 font-medium"
            >
              Clear All
            </button>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {uploadedFiles.length === 0
            ? 'Upload up to 2 images or 1 PDF'
            : `${uploadedFiles.length}/2 files selected`
          }
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Max 10MB per file • JPG, PNG, WebP, PDF
        </p>
      </div>

      {/* Uploaded Files Preview */}
      {uploadedFiles.length > 0 && (
        <div className="flex justify-center gap-4">
          {uploadedFiles.map((uploadedFile, index) => (
            <div key={index} className="relative w-32 h-40 border rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
              {uploadedFile.file.type.startsWith('image/') ? (
                <img
                  src={uploadedFile.preview}
                  alt={uploadedFile.file.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <FileText className="w-8 h-8 text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500 px-2 text-center truncate">PDF</span>
                </div>
              )}

              {/* Processing overlay */}
              {uploadedFile.processing && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                </div>
              )}

              {/* Success badge for merged result */}
              {scanComplete && mergedResult && !uploadedFile.processing && !uploadedFile.error && (
                <div className="absolute top-1 right-1 bg-green-500 text-white p-1 rounded-full">
                  <CheckCircle className="w-3 h-3" />
                </div>
              )}

              {/* Error badge */}
              {uploadedFile.error && !uploadedFile.processing && (
                <div className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full">
                  <AlertCircle className="w-3 h-3" />
                </div>
              )}

              {/* Remove button */}
              {!isScanning && (
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-1 left-1 bg-gray-800 bg-opacity-70 text-white p-1 rounded-full hover:bg-opacity-100"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              {/* File name */}
              <div className="absolute bottom-0 left-0 right-0 bg-white bg-opacity-90 px-1 py-1">
                <p className="text-xs text-gray-700 truncate px-1">
                  Document {index + 1}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Scan Button */}
      {uploadedFiles.length > 0 && !scanComplete && (
        <div className="flex justify-center">
          <button
            onClick={handleScan}
            disabled={isScanning}
            className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isScanning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Scan Passport</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Results Display */}
      {scanComplete && mergedResult && !isScanning && (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            <p className="text-green-800 font-medium">
              Scan Complete! Merged data from {mergedResult.quality_metrics.images_processed} image(s)
            </p>
          </div>

          {/* Merged Results */}
          <div className="border rounded-lg p-4 bg-white">
            <h4 className="font-medium text-gray-900 mb-3">Merged Passport Data</h4>

            {/* Quality Metrics */}
            <div className="grid grid-cols-4 gap-3 mb-3">
              <div>
                <span className="text-xs text-gray-600">Confidence</span>
                <p className={`text-sm font-medium ${getConfidenceColor(mergedResult.quality_metrics.overall_confidence)}`}>
                  {Math.round(mergedResult.quality_metrics.overall_confidence * 100)}%
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-600">Fields</span>
                <p className="text-sm font-medium">{mergedResult.quality_metrics.total_fields}</p>
              </div>
              <div>
                <span className="text-xs text-gray-600">MRZ</span>
                <p className={`text-sm font-medium ${mergedResult.quality_metrics.mrz_found ? 'text-green-600' : 'text-gray-500'}`}>
                  {mergedResult.quality_metrics.mrz_found ? 'Yes' : 'No'}
                </p>
              </div>
              <div>
                <span className="text-xs text-gray-600">Time</span>
                <p className="text-sm font-medium">{mergedResult.processing_time.toFixed(2)}s</p>
              </div>
            </div>

            {/* Extracted Fields */}
            <div className="bg-gray-50 rounded p-3">
              <h5 className="text-xs font-medium text-gray-700 mb-2">Extracted Information</h5>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(mergedResult.merged_data).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                    <div className="text-right">
                      <span className="text-gray-900 truncate">{value.value}</span>
                      <span className={`ml-2 ${getConfidenceColor(value.confidence)}`}>
                        ({Math.round(value.confidence * 100)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Warnings */}
            {mergedResult.warnings && mergedResult.warnings.length > 0 && (
              <div className="mt-3 bg-yellow-50 rounded p-2">
                {mergedResult.warnings.map((warning, i) => (
                  <div key={i} className="flex items-start text-xs text-yellow-700">
                    <AlertCircle className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                    <span>{warning}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedPassportOCR;
