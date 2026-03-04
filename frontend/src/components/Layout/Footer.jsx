import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white/50 backdrop-blur-sm border-t border-white/20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Aikyam</h3>
            <p className="text-sm text-gray-600">
              Transparent Healthcare Insurance Platform
            </p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/hospital" className="text-sm text-gray-600 hover:text-blue-600">
                  Hospital Portal
                </Link>
              </li>
              <li>
                <Link to="/agent" className="text-sm text-gray-600 hover:text-blue-600">
                  Agent Portal
                </Link>
              </li>
              <li>
                <Link to="/patient" className="text-sm text-gray-600 hover:text-blue-600">
                  Patient Portal
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Features</h4>
            <ul className="space-y-2">
              <li className="text-sm text-gray-600">OCR Bill Processing</li>
              <li className="text-sm text-gray-600">Transparent Claims</li>
              <li className="text-sm text-gray-600">Fraud Prevention</li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Contact</h4>
            <ul className="space-y-2">
              <li className="text-sm text-gray-600">support@aikyam.com</li>
              <li className="text-sm text-gray-600">+91 9876543210</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} Aikyam. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}