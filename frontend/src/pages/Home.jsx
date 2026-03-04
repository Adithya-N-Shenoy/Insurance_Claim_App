import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BuildingOfficeIcon, 
  UserGroupIcon, 
  UserIcon,
  ShieldCheckIcon,
  BoltIcon,
  DocumentMagnifyingGlassIcon 
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: ShieldCheckIcon,
    title: 'Full Transparency',
    description: 'Complete visibility into claim amounts, approvals, and rejections',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: BoltIcon,
    title: 'Fast Processing',
    description: 'OCR-powered bill extraction for quick claim submission',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: DocumentMagnifyingGlassIcon,
    title: 'Fraud Prevention',
    description: 'Room photo verification to prevent fraudulent claims',
    color: 'from-orange-500 to-red-500',
  },
];

const portals = [
  {
    title: 'Hospital Portal',
    description: 'Submit patient claims with bill upload and OCR processing',
    icon: BuildingOfficeIcon,
    path: '/hospital',
    color: 'from-blue-600 to-blue-400',
    stats: 'Submit claims in minutes',
  },
  {
    title: 'Insurance Agent Portal',
    description: 'Review and approve claims with transparent breakdown',
    icon: UserGroupIcon,
    path: '/agent',
    color: 'from-purple-600 to-purple-400',
    stats: 'Review & approve claims',
  },
  {
    title: 'Patient Portal',
    description: 'Track your claim status and view transparent breakdown',
    icon: UserIcon,
    path: '/patient',
    color: 'from-green-600 to-green-400',
    stats: 'Real-time updates',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">Aikyam</span>
          </h1>
          <p className="text-2xl text-gray-600 mb-4">Transparent Healthcare Insurance Platform</p>
          <p className="text-xl text-gray-500 max-w-3xl mx-auto mb-12">
            Simplifying healthcare insurance claims with complete transparency for hospitals, agents, and patients
          </p>
          
          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="glass-card rounded-2xl p-8 hover-scale"
              >
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-6`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
          
          {/* Portal Cards */}
          <div className="grid md:grid-cols-3 gap-8">
            {portals.map((portal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="group"
              >
                <Link to={portal.path}>
                  <div className={`glass-card rounded-2xl p-8 h-full relative overflow-hidden`}>
                    <div className={`absolute inset-0 bg-gradient-to-r ${portal.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                    
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-r ${portal.color} flex items-center justify-center mb-6`}>
                      <portal.icon className="w-10 h-10 text-white" />
                    </div>
                    
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">{portal.title}</h2>
                    <p className="text-gray-600 mb-6">{portal.description}</p>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-500">{portal.stats}</span>
                      <span className={`text-${portal.color.split('-')[1]}-600 group-hover:translate-x-2 transition-transform duration-300`}>
                        Access Portal →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>
      
      {/* Stats Section */}
      <section className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold gradient-text mb-2">1000+</div>
              <div className="text-gray-600">Claims Processed</div>
            </div>
            <div>
              <div className="text-4xl font-bold gradient-text mb-2">₹50M+</div>
              <div className="text-gray-600">Claim Amount</div>
            </div>
            <div>
              <div className="text-4xl font-bold gradient-text mb-2">98%</div>
              <div className="text-gray-600">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}