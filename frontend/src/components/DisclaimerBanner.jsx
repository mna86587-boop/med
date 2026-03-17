import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner() {
  return (
    <div className="bg-amber-100 border-b border-amber-200 text-amber-900 px-4 py-3 sm:px-6 lg:px-8">
      <div className="container mx-auto flex items-center justify-center text-sm md:text-base font-medium text-center">
        <AlertTriangle className="w-5 h-5 mr-2 flex-shrink-0" />
        <p>
          <strong>Risk Awareness Report:</strong> This platform assists in identifying potential duplication or misuse of X-ray images. It does not provide medical diagnosis and should not replace professional medical evaluation.
        </p>
      </div>
    </div>
  );
}
