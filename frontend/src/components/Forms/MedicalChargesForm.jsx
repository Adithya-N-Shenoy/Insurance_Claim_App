import React from 'react';
import { motion } from 'framer-motion';

const medicalCategories = {
  'Room & Accommodation': {
    general_ward: 'General Ward',
    semi_private_room: 'Semi-Private Room',
    private_room: 'Private Room',
    icu_charges: 'ICU Charges',
    nicu_picu_charges: 'NICU/PICU Charges',
    emergency_room: 'Emergency Room',
  },
  'Medical Services': {
    doctor_consultation: 'Doctor Consultation',
    surgeon_fees: 'Surgeon Fees',
    specialist_consultation: 'Specialist Consultation',
    nursing_charges: 'Nursing Charges',
    anesthesia_charges: 'Anesthesia Charges',
  },
  'Diagnostics & Tests': {
    laboratory_tests: 'Laboratory Tests',
    xray_charges: 'X-Ray Charges',
    mri_ct_scan: 'MRI/CT Scan',
    ultrasound: 'Ultrasound',
    ecg_eeg: 'ECG/EEG',
  },
  'Treatment & Procedures': {
    surgery_charges: 'Surgery Charges',
    dialysis: 'Dialysis',
    chemotherapy_radiotherapy: 'Chemotherapy/Radiotherapy',
    blood_transfusion: 'Blood Transfusion',
  },
  'Medications & Supplies': {
    pharmacy_medications: 'Pharmacy/Medications',
    medical_supplies: 'Medical Supplies',
    implants_prosthetics: 'Implants/Prosthetics',
    surgical_equipment: 'Surgical Equipment',
  },
  'Other Services': {
    ambulance_charges: 'Ambulance Charges',
    physiotherapy: 'Physiotherapy',
    rehabilitation: 'Rehabilitation',
    miscellaneous: 'Miscellaneous',
  },
};

export default function MedicalChargesForm({ values, onChange, readOnly = false }) {
  const handleChange = (field, value) => {
    onChange({
      ...values,
      [field]: parseFloat(value) || 0,
    });
  };

  const calculateTotal = () => {
    return Object.values(values).reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
  };

  return (
    <div className="space-y-8">
      {Object.entries(medicalCategories).map(([category, fields]) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-6 border border-gray-200"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{category}</h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(fields).map(([field, label]) => (
              <div key={field}>
                <label className="block text-sm text-gray-600 mb-1">{label}</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-gray-500">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={values[field] || 0}
                    onChange={(e) => handleChange(field, e.target.value)}
                    readOnly={readOnly}
                    className={`w-full px-4 py-3 pl-8 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200
                      ${readOnly ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
          <span className="text-3xl font-bold gradient-text">
            ₹{calculateTotal().toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}