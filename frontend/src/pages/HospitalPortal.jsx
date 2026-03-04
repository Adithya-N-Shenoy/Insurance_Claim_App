import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import axios from 'axios';
import {
  DocumentArrowUpIcon,
  PhotoIcon,
  BuildingOfficeIcon,
  UserIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

// Insurance companies list
const insuranceCompanies = [
  'ICICI Lombard',
  'HDFC ERGO',
  'Star Health Insurance',
  'Care Health Insurance',
  'Max Bupa Health Insurance',
  'Bajaj Allianz',
  'Niva Bupa',
  'PolicyBazaar',
  'Acko General Insurance',
  'Digit Insurance',
  'Other',
];

// Form validation schema
const claimSchema = z.object({
  insurance_company: z.string().min(1, 'Insurance company is required'),
  patient_info: z.object({
    full_name: z.string().min(1, 'Patient name is required'),
    date_of_birth: z.string().min(1, 'Date of birth is required'),
    gender: z.string().min(1, 'Gender is required'),
    contact_number: z.string().min(10, 'Valid contact number is required'),
    policy_number: z.string().min(1, 'Policy number is required'),
    address: z.string().min(1, 'Address is required'),
  }),
  admission_details: z.object({
    admission_date: z.string().min(1, 'Admission date is required'),
    discharge_date: z.string().min(1, 'Discharge date is required'),
    admission_type: z.string().min(1, 'Admission type is required'),
    length_of_stay: z.number().min(1, 'Length of stay is required'),
  }),
  hospital_staff: z.object({
    staff_name: z.string().min(1, 'Staff name is required'),
    designation: z.string().min(1, 'Designation is required'),
    contact_number: z.string().min(10, 'Contact number is required'),
    email: z.string().email('Valid email is required'),
  }),
});

// Medical charges fields
const medicalFields = {
  'Room & Accommodation': [
    'general_ward',
    'semi_private_room',
    'private_room',
    'icu_charges',
    'nicu_picu_charges',
    'emergency_room',
  ],
  'Medical Services': [
    'doctor_consultation',
    'surgeon_fees',
    'specialist_consultation',
    'nursing_charges',
    'anesthesia_charges',
  ],
  'Diagnostics & Tests': [
    'laboratory_tests',
    'xray_charges',
    'mri_ct_scan',
    'ultrasound',
    'ecg_eeg',
  ],
  'Treatment & Procedures': [
    'surgery_charges',
    'dialysis',
    'chemotherapy_radiotherapy',
    'blood_transfusion',
  ],
  'Medications & Supplies': [
    'pharmacy_medications',
    'medical_supplies',
    'implants_prosthetics',
    'surgical_equipment',
  ],
  'Other Services': [
    'ambulance_charges',
    'physiotherapy',
    'rehabilitation',
    'miscellaneous',
  ],
};

const fieldLabels = {
  general_ward: 'General Ward',
  semi_private_room: 'Semi-Private Room',
  private_room: 'Private Room',
  icu_charges: 'ICU Charges',
  nicu_picu_charges: 'NICU/PICU Charges',
  emergency_room: 'Emergency Room',
  doctor_consultation: 'Doctor Consultation',
  surgeon_fees: 'Surgeon Fees',
  specialist_consultation: 'Specialist Consultation',
  nursing_charges: 'Nursing Charges',
  anesthesia_charges: 'Anesthesia Charges',
  laboratory_tests: 'Laboratory Tests',
  xray_charges: 'X-Ray Charges',
  mri_ct_scan: 'MRI/CT Scan',
  ultrasound: 'Ultrasound',
  ecg_eeg: 'ECG/EEG',
  surgery_charges: 'Surgery Charges',
  dialysis: 'Dialysis',
  chemotherapy_radiotherapy: 'Chemotherapy/Radiotherapy',
  blood_transfusion: 'Blood Transfusion',
  pharmacy_medications: 'Pharmacy/Medications',
  medical_supplies: 'Medical Supplies',
  implants_prosthetics: 'Implants/Prosthetics',
  surgical_equipment: 'Surgical Equipment',
  ambulance_charges: 'Ambulance Charges',
  physiotherapy: 'Physiotherapy',
  rehabilitation: 'Rehabilitation',
  miscellaneous: 'Miscellaneous',
};

export default function HospitalPortal() {
  const [step, setStep] = useState(1);
  const [billFile, setBillFile] = useState(null);
  const [roomPhoto, setRoomPhoto] = useState(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [medicalCharges, setMedicalCharges] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      admission_details: {
        length_of_stay: 1,
      },
    },
  });

  // Calculate total
  const totalAmount = Object.values(medicalCharges).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);

  // Bill upload dropzone
  const onBillDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setBillFile(file);
    setIsProcessingOCR(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const toastId = toast.loading('Processing bill with OCR...');
      
      const response = await axios.post('http://localhost:8000/api/hospital/upload-bill', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        // Auto-fill mapped fields
        const mapped = response.data.mapped_fields;
        setMedicalCharges(prev => ({ ...prev, ...mapped }));
        
        toast.success('Bill processed successfully!', { id: toastId });
      }
    } catch (error) {
      toast.error('OCR processing failed. Please enter manually.');
      console.error('OCR Error:', error);
    } finally {
      setIsProcessingOCR(false);
    }
  }, []);

  const { getRootProps: getBillRootProps, getInputProps: getBillInputProps } = useDropzone({
    onDrop: onBillDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 1,
  });

  // Room photo dropzone
  const onPhotoDrop = useCallback((acceptedFiles) => {
    setRoomPhoto(acceptedFiles[0]);
  }, []);

  const { getRootProps: getPhotoRootProps, getInputProps: getPhotoInputProps } = useDropzone({
    onDrop: onPhotoDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    maxSize: 50 * 1024 * 1024,
    maxFiles: 1,
  });

  // Handle medical charge change
  const handleMedicalChargeChange = (field, value) => {
    setMedicalCharges(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0,
    }));
  };

  // Submit claim
  const onSubmit = async (data) => {
    if (!billFile || !roomPhoto) {
      toast.error('Please upload both bill and room photo');
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading('Submitting claim...');

    try {
      const formData = new FormData();
      
      // Append form data
      formData.append('insurance_company', data.insurance_company);
      formData.append('patient_info', JSON.stringify(data.patient_info));
      formData.append('admission_details', JSON.stringify(data.admission_details));
      formData.append('medical_charges', JSON.stringify(medicalCharges));
      formData.append('hospital_staff', JSON.stringify(data.hospital_staff));
      formData.append('bill_file', billFile);
      formData.append('room_photo', roomPhoto);

      const response = await axios.post('http://localhost:8000/api/hospital/submit-claim', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        toast.success(`Claim submitted successfully! Claim Number: ${response.data.claim_number}`, {
          id: toastId,
          duration: 6000,
        });
        
        // Reset form
        setStep(1);
        setBillFile(null);
        setRoomPhoto(null);
        setMedicalCharges({});
      }
    } catch (error) {
      toast.error('Failed to submit claim. Please try again.', { id: toastId });
      console.error('Submission Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Hospital Portal</h1>
          <p className="text-xl text-gray-600">Submit Insurance Claims</p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>1</div>
              <span className="ml-2 font-medium">Upload Documents</span>
            </div>
            <div className={`w-20 h-1 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
            <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}>2</div>
              <span className="ml-2 font-medium">Claim Details</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 1: Upload Documents */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Bill Upload */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <DocumentArrowUpIcon className="w-6 h-6 mr-2 text-blue-600" />
                  Step 1: Upload Documents
                </h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient Bill *
                    </label>
                    <div
                      {...getBillRootProps()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                        ${billFile ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'}`}
                    >
                      <input {...getBillInputProps()} />
                      <DocumentArrowUpIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                      {billFile ? (
                        <div>
                          <p className="text-green-600 font-medium">{billFile.name}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {(billFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-gray-600">Drop bill here or click to upload</p>
                          <p className="text-sm text-gray-500 mt-1">PDF or Image (max 50MB)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Room Photo Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient Room Photo * <span className="text-xs text-gray-500">(Required proof to prevent fraud)</span>
                    </label>
                    <div
                      {...getPhotoRootProps()}
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                        ${roomPhoto ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'}`}
                    >
                      <input {...getPhotoInputProps()} />
                      <PhotoIcon className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                      {roomPhoto ? (
                        <div>
                          <p className="text-green-600 font-medium">{roomPhoto.name}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {(roomPhoto.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-gray-600">Drop photo here or click to upload</p>
                          <p className="text-sm text-gray-500 mt-1">JPG or PNG (max 50MB)</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {isProcessingOCR && (
                <div className="glass-card rounded-2xl p-6 bg-blue-50 border border-blue-200">
                  <div className="flex items-center">
                    <ArrowPathIcon className="w-5 h-5 text-blue-600 animate-spin mr-3" />
                    <p className="text-blue-700">Processing bill with OCR. Please wait...</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!billFile || !roomPhoto}
                  className="btn-primary"
                >
                  Next: Claim Details →
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Claim Details */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Insurance Company */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Insurance Company</h2>
                <select
                  {...register('insurance_company')}
                  className="input-field"
                >
                  <option value="">Select Insurance Company</option>
                  {insuranceCompanies.map(company => (
                    <option key={company} value={company}>{company}</option>
                  ))}
                </select>
                {errors.insurance_company && (
                  <p className="mt-1 text-sm text-red-600">{errors.insurance_company.message}</p>
                )}
              </div>

              {/* Patient Information */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <UserIcon className="w-6 h-6 mr-2 text-blue-600" />
                  Patient Information
                </h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      {...register('patient_info.full_name')}
                      className="input-field"
                      placeholder="Enter patient name"
                    />
                    {errors.patient_info?.full_name && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.full_name.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                    <input
                      type="date"
                      {...register('patient_info.date_of_birth')}
                      className="input-field"
                    />
                    {errors.patient_info?.date_of_birth && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.date_of_birth.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select {...register('patient_info.gender')} className="input-field">
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    {errors.patient_info?.gender && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.gender.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number *</label>
                    <input
                      {...register('patient_info.contact_number')}
                      className="input-field"
                      placeholder="+91 9876543210"
                    />
                    {errors.patient_info?.contact_number && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.contact_number.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Policy Number *</label>
                    <input
                      {...register('patient_info.policy_number')}
                      className="input-field"
                      placeholder="Enter policy number"
                    />
                    {errors.patient_info?.policy_number && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.policy_number.message}</p>
                    )}
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                    <textarea
                      {...register('patient_info.address')}
                      rows="3"
                      className="input-field"
                      placeholder="Enter complete address"
                    />
                    {errors.patient_info?.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.patient_info.address.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Admission Details */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <CalendarIcon className="w-6 h-6 mr-2 text-blue-600" />
                  Admission Details
                </h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Admission Date *</label>
                    <input
                      type="date"
                      {...register('admission_details.admission_date')}
                      className="input-field"
                    />
                    {errors.admission_details?.admission_date && (
                      <p className="mt-1 text-sm text-red-600">{errors.admission_details.admission_date.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discharge Date *</label>
                    <input
                      type="date"
                      {...register('admission_details.discharge_date')}
                      className="input-field"
                    />
                    {errors.admission_details?.discharge_date && (
                      <p className="mt-1 text-sm text-red-600">{errors.admission_details.discharge_date.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Admission Type *</label>
                    <select {...register('admission_details.admission_type')} className="input-field">
                      <option value="Planned">Planned</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                    {errors.admission_details?.admission_type && (
                      <p className="mt-1 text-sm text-red-600">{errors.admission_details.admission_type.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Length of Stay (days) *</label>
                    <input
                      type="number"
                      min="1"
                      {...register('admission_details.length_of_stay', { valueAsNumber: true })}
                      className="input-field"
                    />
                    {errors.admission_details?.length_of_stay && (
                      <p className="mt-1 text-sm text-red-600">{errors.admission_details.length_of_stay.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Medical Charges */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                  <CurrencyRupeeIcon className="w-6 h-6 mr-2 text-blue-600" />
                  Medical Charges
                </h2>
                
                <div className="space-y-8">
                  {Object.entries(medicalFields).map(([category, fields]) => (
                    <div key={category}>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">{category}</h3>
                      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {fields.map(field => (
                          <div key={field}>
                            <label className="block text-sm text-gray-600 mb-1">
                              {fieldLabels[field]}
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-3 text-gray-500">₹</span>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={medicalCharges[field] || 0}
                                onChange={(e) => handleMedicalChargeChange(field, e.target.value)}
                                className="input-field pl-8"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total Bill Amount:</span>
                    <span className="text-3xl font-bold gradient-text">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Hospital Staff Information */}
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Hospital Staff Information</h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Staff Name *</label>
                    <input
                      {...register('hospital_staff.staff_name')}
                      className="input-field"
                      placeholder="Enter staff name"
                    />
                    {errors.hospital_staff?.staff_name && (
                      <p className="mt-1 text-sm text-red-600">{errors.hospital_staff.staff_name.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Designation *</label>
                    <input
                      {...register('hospital_staff.designation')}
                      className="input-field"
                      placeholder="e.g., Nurse, Admin"
                    />
                    {errors.hospital_staff?.designation && (
                      <p className="mt-1 text-sm text-red-600">{errors.hospital_staff.designation.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number *</label>
                    <input
                      {...register('hospital_staff.contact_number')}
                      className="input-field"
                      placeholder="+91 9876543210"
                    />
                    {errors.hospital_staff?.contact_number && (
                      <p className="mt-1 text-sm text-red-600">{errors.hospital_staff.contact_number.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      {...register('hospital_staff.email')}
                      className="input-field"
                      placeholder="staff@hospital.com"
                    />
                    {errors.hospital_staff?.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.hospital_staff.email.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                >
                  ← Back
                </button>
                
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary"
                >
                  {isSubmitting ? (
                    <>
                      <ArrowPathIcon className="w-5 h-5 animate-spin mr-2 inline" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Claim →'
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </form>
      </div>
    </div>
  );
}