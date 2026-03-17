import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, FileSearch, CheckCircle } from 'lucide-react';

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto py-12">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6 drop-shadow-sm">
          Welcome to X-Ray Verify
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
          An AI-Assisted Authenticity and Misuse Detection System designed to protect system integrity and flag suspicious X-ray image duplications.
        </p>
        <Link 
          to="/upload" 
          className="inline-flex items-center px-8 py-4 text-lg font-semibold rounded-lg text-white bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
        >
          Verify an Image
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mt-12 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="text-blue-600 w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">Prevent Duplication</h3>
          <p className="text-gray-600">Cross-reference uploads with our database to detect duplicate images associated with different identities.</p>
        </div>
        <div className="text-center">
          <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileSearch className="text-amber-600 w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">AI-Powered Similarity</h3>
          <p className="text-gray-600">Uses advanced deep learning models (ResNet50) to measure physical similarities, ignoring superficial changes.</p>
        </div>
        <div className="text-center">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600 w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">Risk Reporting</h3>
          <p className="text-gray-600">Generates instant structured risk awareness reports to support investigations.</p>
        </div>
      </div>
    </div>
  );
}
