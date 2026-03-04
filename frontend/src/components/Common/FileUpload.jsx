import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { DocumentArrowUpIcon, PhotoIcon } from '@heroicons/react/24/outline';

export default function FileUpload({
  onFileSelect,
  accept = { 'image/*': ['.png', '.jpg', '.jpeg'], 'application/pdf': ['.pdf'] },
  maxSize = 50 * 1024 * 1024,
  multiple = false,
  type = 'document',
  label,
  required = false,
}) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(multiple ? acceptedFiles : acceptedFiles[0]);
    }
  }, [onFileSelect, multiple]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple,
  });

  const Icon = type === 'photo' ? PhotoIcon : DocumentArrowUpIcon;

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'}`}
      >
        <input {...getInputProps()} />
        
        <Icon className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
        
        {isDragActive ? (
          <p className="text-blue-600 font-medium">Drop the files here...</p>
        ) : (
          <>
            <p className="text-gray-600 font-medium">
              Drag & drop or <span className="text-blue-600">browse</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {Object.keys(accept).map(key => 
                accept[key].join(', ')
              ).join(' or ')} (max {maxSize / 1024 / 1024}MB)
            </p>
          </>
        )}

        {acceptedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-green-50 rounded-lg"
          >
            <p className="text-sm text-green-700 font-medium">
              {multiple 
                ? `${acceptedFiles.length} files selected`
                : acceptedFiles[0].name
              }
            </p>
            {!multiple && (
              <p className="text-xs text-green-600 mt-1">
                {(acceptedFiles[0].size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}