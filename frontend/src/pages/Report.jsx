import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { AlertCircle, CheckCircle, ShieldAlert, ArrowLeft } from 'lucide-react';

export default function Report() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [xrayData, setXrayData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We attach a real-time listener to the report, because it might still be generating via Cloud Function
    const unsub = onSnapshot(doc(db, 'reports', id), async (docSnap) => {
      if (docSnap.exists()) {
        const repData = docSnap.data();
        setReport(repData);

        // Fetch the corresponding X-ray data for image display
        if (repData.xray_id) {
          const xraySnap = await getDoc(doc(db, 'xrays', repData.xray_id));
          if (xraySnap.exists()) {
            setXrayData(xraySnap.data());
          }
        }
        setLoading(false);
      } else {
        // Not generated yet, or invalid ID. Still keeping listener.
      }
    });

    return () => unsub();
  }, [id]);

  if (loading) return (
    <div className="py-24 text-center">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-medium">Generating Risk Awareness Report...</p>
        <p className="text-sm text-gray-400 mt-2">AI similarity analysis is currently running.</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/dashboard" className="text-blue-600 hover:underline flex items-center mb-6 font-medium">
        <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {/* Header */}
        <div className={`p-6 border-b text-white flex items-center justify-between
          ${report.risk_level === 'HIGH' ? 'bg-red-600' : 
            report.risk_level === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-600'}`}
        >
          <div className="flex items-center space-x-3">
            {report.risk_level === 'HIGH' ? <ShieldAlert size={32} /> : 
             report.risk_level === 'MEDIUM' ? <AlertCircle size={32} /> : 
             <CheckCircle size={32} />}
            <div>
              <h2 className="text-2xl font-bold">Risk Assessment: {report.risk_level}</h2>
              <p className="text-opacity-90">{report.message}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium opacity-80 uppercase tracking-widest">Report ID</p>
            <p className="font-mono">{report.id.substring(0, 8)}</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 grid md:grid-cols-2 gap-12">
          
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Analysis Results</h3>
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 mb-1">Similar Images Found in Database</p>
                <p className="text-2xl font-bold text-gray-900">{report.similar_images_found}</p>
              </div>

              {report.similarity_scores?.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-500 mb-2">Top Similarity Scores</p>
                  <ul className="space-y-2">
                    {report.similarity_scores.slice(0, 3).map((score, i) => (
                      <li key={i} className="flex justify-between items-center bg-white p-2 rounded border">
                        <span className="text-sm text-gray-600">Match #{i+1}</span>
                        <span className={`font-mono font-bold ${(score*100) > 85 ? 'text-red-600' : 'text-gray-900'}`}>
                          {(score * 100).toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-8 p-4 border border-blue-200 bg-blue-50 rounded-lg text-sm text-blue-800">
              <strong>Notice:</strong> High similarity does not definitively prove fraud. It indicates mathematical feature overlap that warrants human review.
            </div>
          </div>

          <div>
             <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Uploaded Evidence</h3>
             {xrayData && (
                <div className="space-y-4">
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border">
                    <img src={xrayData.image_url} alt="X-ray upload" className="w-full h-full object-cover" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                    <div>
                      <span className="block text-gray-500">Patient ID</span>
                      <span className="font-medium text-gray-900">{xrayData.patient_id}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500">Capture Date</span>
                      <span className="font-medium text-gray-900">{xrayData.capture_date}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="block text-gray-500">Facility</span>
                      <span className="font-medium text-gray-900">{xrayData.imaging_center}</span>
                    </div>
                  </div>
                </div>
             )}
          </div>

        </div>
      </div>
    </div>
  );
}
