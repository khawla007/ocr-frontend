'use client'

import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuth } from '@/contexts/AuthContext'
import EnhancedPassportOCR from '@/components/visa/EnhancedPassportOCR'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Check, AlertCircle, ArrowRight, ArrowLeft, User, FileText, Globe, Calendar } from 'lucide-react'

const applicationSchema = z.object({
  visaType: z.enum(['tourist', 'business', 'student', 'work']),
  destinationCountry: z.string().min(2, 'Please select a destination country'),
  purpose: z.string().min(10, 'Please provide purpose of visit (min 10 characters)'),
  travelDate: z.string().min(1, 'Please select travel date'),
  duration: z.string().min(1, 'Please select duration'),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  dateOfBirth: z.string().min(1, 'Please enter date of birth'),
  passportNumber: z.string().min(6, 'Please enter valid passport number'),
  nationality: z.string().min(2, 'Please select nationality'),
  email: z.string().email('Please enter valid email'),
  phone: z.string().min(10, 'Please enter valid phone number'),
  address: z.string().min(10, 'Please enter complete address'),
})

type ApplicationFormData = z.infer<typeof applicationSchema>

interface DocumentFile {
  file: File
  preview: string
  uploaded: boolean
  error?: string
  ocrProcessed?: boolean
  ocrData?: {
    success: boolean
    data: Record<string, any>
    confidence: number
    processingTime?: number
    metadata?: any
  }
}

export default function VisaApplicationPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [documents, setDocuments] = useState<DocumentFile[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const form = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      visaType: 'tourist',
      destinationCountry: '',
      purpose: '',
      travelDate: '',
      duration: '',
      firstName: '',
      lastName: '',
      dateOfBirth: '',
      passportNumber: '',
      nationality: '',
      email: user?.email || '',
      phone: '',
      address: '',
    },
  })

  const totalSteps = 4

  const steps = [
    {
      id: 1,
      title: 'Visa Details',
      description: 'Select visa type and destination',
      icon: Globe,
    },
    {
      id: 2,
      title: 'Personal Information',
      description: 'Your personal and contact details',
      icon: User,
    },
    {
      id: 3,
      title: 'Document Upload',
      description: 'Upload required documents',
      icon: FileText,
    },
    {
      id: 4,
      title: 'Review & Submit',
      description: 'Review your application',
      icon: Check,
    },
  ]

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const onSubmit = async (data: ApplicationFormData) => {
    setIsSubmitting(true)
    try {
      // Validate that all documents are uploaded
      const allUploaded = documents.every(doc => doc.uploaded)
      if (!allUploaded) {
        alert('Please upload and wait for all documents to be processed.')
        return
      }

      // Create application object mapped to backend schema
      const application = {
        visa_type: data.visaType,
        destination_country: data.destinationCountry,
        purpose: data.purpose,
        travel_date: data.travelDate,
        duration: data.duration,
        first_name: data.firstName,
        last_name: data.lastName,
        date_of_birth: data.dateOfBirth,
        passport_number: data.passportNumber,
        nationality: data.nationality,
        email: data.email,
        phone: data.phone,
        address: data.address,
        ocr_data: documents.length > 0 ? documents[0].ocrData : null,
      }

      // Submit to Backend API
      const response = await fetch('http://localhost:3001/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(application),
      })

      if (response.ok) {
        setSubmitted(true)
      } else {
        throw new Error('Failed to submit application')
      }
    } catch (error) {
      console.error('Submission error:', error)
      alert('Failed to submit application. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <ProtectedRoute requireEmailVerified={true}>
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow-lg rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Application Submitted Successfully!
              </h1>
              <p className="text-gray-600 mb-8">
                Your visa application has been submitted and is now being processed.
                You will receive updates via email as your application progresses.
              </p>
              <div className="space-y-4">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Go to Dashboard
                </Link>
                <div>
                  <Link
                    href="/visa/new"
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Submit Another Application
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute requireEmailVerified={true}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  href="/dashboard"
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  ← Dashboard
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Visa Application</h1>
              </div>
              <div className="text-sm text-gray-600">
                Step {currentStep} of {totalSteps}
              </div>
            </div>
          </div>
        </header>

        {/* Progress Bar */}
        <div className="bg-white border-b">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              {steps.map((step) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                      currentStep >= step.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {step.id}
                  </div>
                  <div
                    className={`ml-2 text-sm ${
                      currentStep >= step.id ? 'text-blue-600 font-medium' : 'text-gray-500'
                    }`}
                  >
                    {step.title}
                  </div>
                  {step.id < steps.length && (
                    <div className="w-12 h-0.5 bg-gray-200 mx-4" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow-lg rounded-lg p-8">
            {/* Step 1: Visa Details */}
            {currentStep === 1 && (
              <div>
                <div className="flex items-center mb-6">
                  <Globe className="w-6 h-6 text-blue-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Visa Details</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Visa Type *
                    </label>
                    <select
                      {...form.register('visaType')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="tourist">Tourist Visa</option>
                      <option value="business">Business Visa</option>
                      <option value="student">Student Visa</option>
                      <option value="work">Work Visa</option>
                    </select>
                    {form.formState.errors.visaType && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.visaType.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Destination Country *
                    </label>
                    <select
                      {...form.register('destinationCountry')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select a country</option>
                      <option value="US">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="SG">Singapore</option>
                      <option value="JP">Japan</option>
                    </select>
                    {form.formState.errors.destinationCountry && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.destinationCountry.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Purpose of Visit *
                    </label>
                    <textarea
                      {...form.register('purpose')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Describe the purpose of your visit..."
                    />
                    {form.formState.errors.purpose && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.purpose.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Intended Travel Date *
                    </label>
                    <input
                      {...form.register('travelDate')}
                      type="date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.travelDate && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.travelDate.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration of Stay *
                    </label>
                    <select
                      {...form.register('duration')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select duration</option>
                      <option value="1_week">1 week</option>
                      <option value="2_weeks">2 weeks</option>
                      <option value="1_month">1 month</option>
                      <option value="3_months">3 months</option>
                      <option value="6_months">6 months</option>
                      <option value="1_year">1 year</option>
                    </select>
                    {form.formState.errors.duration && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.duration.message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Personal Information */}
            {currentStep === 2 && (
              <div>
                <div className="flex items-center mb-6">
                  <User className="w-6 h-6 text-blue-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      {...form.register('firstName')}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      {...form.register('lastName')}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.lastName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth *
                    </label>
                    <input
                      {...form.register('dateOfBirth')}
                      type="date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.dateOfBirth && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.dateOfBirth.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Passport Number *
                    </label>
                    <input
                      {...form.register('passportNumber')}
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.passportNumber && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.passportNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nationality *
                    </label>
                    <select
                      {...form.register('nationality')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select nationality</option>
                      <option value="US">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="IN">India</option>
                      <option value="SG">Singapore</option>
                    </select>
                    {form.formState.errors.nationality && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.nationality.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      {...form.register('email')}
                      type="email"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.email && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      {...form.register('phone')}
                      type="tel"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                    {form.formState.errors.phone && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.phone.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Residential Address *
                    </label>
                    <textarea
                      {...form.register('address')}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter your complete residential address..."
                    />
                    {form.formState.errors.address && (
                      <p className="mt-1 text-sm text-red-600">{form.formState.errors.address.message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Document Upload */}
            {currentStep === 3 && (
              <div>
                <div className="flex items-center mb-6">
                  <FileText className="w-6 h-6 text-blue-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Passport Upload</h2>
                </div>

                <EnhancedPassportOCR
                  onOCRComplete={(ocrDataArray) => {
                    console.log('=== OCR COMPLETE CALLBACK ===');
                    console.log('ocrDataArray:', ocrDataArray);

                    // Get the first (merged) OCR result
                    const ocrData = ocrDataArray[0];
                    console.log('ocrData:', ocrData);

                    if (ocrData?.data) {
                      const data = ocrData.data;
                      console.log('data:', data);

                      // Map OCR fields to form fields and auto-fill
                      const fieldMapping: Record<string, string> = {
                        'given_names': 'firstName',
                        'surname': 'lastName',
                        'document_number': 'passportNumber',
                        'passport_number': 'passportNumber',
                        'date_of_birth': 'dateOfBirth',
                        'nationality': 'nationality',
                        'sex': 'sex',
                        'address': 'address',
                      };

                      // Nationality name to country code mapping
                      const nationalityToCode: Record<string, string> = {
                        'INDIAN': 'IN',
                        'IND': 'IN',
                        'INDIA': 'IN',
                        'AMERICAN': 'US',
                        'USA': 'US',
                        'BRITISH': 'UK',
                        'GBR': 'UK',
                        'CANADIAN': 'CA',
                        'CAN': 'CA',
                        'AUSTRALIAN': 'AU',
                        'AUS': 'AU',
                        'SINGAPOREAN': 'SG',
                        'SGP': 'SG',
                      };

                      // First, handle name split from full_name BEFORE doing field mapping
                      // This prevents full_name from overwriting the split names
                      if (data.full_name && typeof data.full_name === 'string') {
                        const nameParts = data.full_name.trim().split(/\s+/);
                        console.log('Full name parts:', nameParts);

                        if (nameParts.length >= 2) {
                          // First word(s) are first name, last word is last name
                          const firstNameValue = nameParts.slice(0, -1).join(' ');
                          const lastNameValue = nameParts[nameParts.length - 1];
                          console.log('Setting firstName to:', firstNameValue);
                          console.log('Setting lastName to:', lastNameValue);
                          form.setValue('firstName', firstNameValue, { shouldValidate: true });
                          form.setValue('lastName', lastNameValue, { shouldValidate: true });
                        } else if (nameParts.length === 1) {
                          console.log('Setting firstName to:', nameParts[0]);
                          form.setValue('firstName', nameParts[0], { shouldValidate: true });
                        }
                      }

                      // Now fill other fields (skip full_name to avoid overwriting)
                      Object.entries(data).forEach(([ocrField, value]) => {
                        // Skip full_name and given_names/surname since we handled names above
                        if (ocrField === 'full_name' || ocrField === 'given_names' || ocrField === 'surname') {
                          return;
                        }

                        if (value && typeof value === 'string') {
                          const formField = fieldMapping[ocrField];

                          // Convert nationality name to country code
                          let finalValue = value;
                          if (ocrField === 'nationality') {
                            finalValue = nationalityToCode[value.toUpperCase()] || value;
                          }

                          if (formField) {
                            console.log(`Setting ${formField} = ${finalValue} from ${ocrField}`);
                            form.setValue(formField as any, finalValue, { shouldValidate: true });
                          }
                        }
                      });

                      // Log current form values for debugging
                      setTimeout(() => {
                        console.log('=== FORM VALUES AFTER FILL ===');
                        console.log('firstName:', form.getValues('firstName'));
                        console.log('lastName:', form.getValues('lastName'));
                        console.log('passportNumber:', form.getValues('passportNumber'));
                        console.log('dateOfBirth:', form.getValues('dateOfBirth'));
                        console.log('nationality:', form.getValues('nationality'));
                      }, 100);

                      // Auto-navigate to Step 2 to show the filled form
                      setTimeout(() => {
                        setCurrentStep(2);
                      }, 500);
                    }

                    // Store documents
                    const newDocs = ocrDataArray.map(ocrData => ({
                      file: ocrData.file || new File([], 'passport.jpg'),
                      preview: ocrData.file ? URL.createObjectURL(ocrData.file) : '',
                      uploaded: true,
                      ocrProcessed: true,
                      ocrData: ocrData
                    }))
                    setDocuments(newDocs)
                  }}
                  onError={(error) => {
                    console.error('OCR Error:', error)
                  }}
                />
              </div>
            )}

            {/* Step 4: Review & Submit */}
            {currentStep === 4 && (
              <div>
                <div className="flex items-center mb-6">
                  <Check className="w-6 h-6 text-blue-600 mr-2" />
                  <h2 className="text-xl font-semibold text-gray-900">Review & Submit</h2>
                </div>

                <div className="space-y-6">
                  {/* Application Summary */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Application Summary</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Visa Type:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('visaType')}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Destination:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('destinationCountry')}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Travel Date:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('travelDate')}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Duration:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('duration')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Personal Information Summary */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-gray-700">Name:</span>
                        <span className="ml-2 text-sm text-gray-900">
                          {form.watch('firstName')} {form.watch('lastName')}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Email:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('email')}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Phone:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('phone')}</span>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-700">Passport:</span>
                        <span className="ml-2 text-sm text-gray-900">{form.watch('passportNumber')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Documents Summary */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Documents ({documents.length})</h3>

                    {documents.length === 0 ? (
                      <p className="text-sm text-gray-500">No documents uploaded</p>
                    ) : (
                      <div className="space-y-2">
                        {documents.map((doc, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span className="text-gray-900">{doc.file.name}</span>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              doc.uploaded
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {doc.uploaded ? 'Uploaded' : 'Pending'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Terms and Conditions */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start">
                      <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-medium mb-1">Please review carefully:</p>
                        <ul className="list-disc list-inside space-y-1">
                          <li>Ensure all information is accurate and matches your documents</li>
                          <li>Uploaded documents will be verified by our team</li>
                          <li>Processing times vary by destination and visa type</li>
                          <li>You can track your application status in your dashboard</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-8 flex justify-between">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </button>

              {currentStep < totalSteps ? (
                <button
                  onClick={nextStep}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={form.handleSubmit(onSubmit)}
                  disabled={isSubmitting || documents.length === 0}
                  className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}