import React, { useState } from 'react';
import { db, storage } from '../firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle } from 'lucide-react';

export default function Upload({ user }) {
  const [file, setFile] = useState(null);
  const [patientId, setPatientId] = useState('');
  const [imagingCenter, setImagingCenter] = useState('');
  const [captureDate, setCaptureDate] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState('');

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type.startsWith('image/')) {
      if (selected.size > 10 * 1024 * 1024) {
        setError("File size exceeds 10MB limit.");
        setFile(null);
      } else {
        setFile(selected);
        setError('');
      }
    } else {
      setError("Please select a valid image file (PNG/JPG).");
      setFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setProgress('Uploading image...');

    try {
      // 1. Upload to storage
      const fileId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const storageRef = ref(storage, `xrays/${user.uid}/${fileId}`);
      await uploadBytes(storageRef, file);
      const fileUrl = await getDownloadURL(storageRef);

      setProgress('Saving metadata and requesting AI analysis...');

      // 2. Create document in firestore
      const xrayData = {
        id: fileId,
        user_id: user.uid,
        patient_id: patientId,
        capture_date: captureDate,
        imaging_center: imagingCenter,
        image_url: fileUrl,
        upload_timestamp: serverTimestamp(),
      };

      await setDoc(doc(db, 'xrays', fileId), xrayData);

      // The cloud function orchestrator will be triggered.
      // We simulate waiting for the report creation by just redirecting to a "processing/waiting" view
      // Or we can poll firestore. For simplicity, we navigate to Dashboard. 
      // In a more robust implementation, we'd navigate to `/report/rep_${fileId}` and listen for updates.
      
      navigate(`/dashboard`);

    } catch (err) {
      console.error(err);
      setError('An error occurred during upload. Please try again.');
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 bg-white p-8 rounded-2xl shadow-sm border">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Upload X-Ray for Verification</h2>
        <p className="text-gray-500 mt-1">Provide image and metadata to run similarity checks.</p>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* File Drop Area */}
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition">
          <input 
            type="file" 
            accept="image/png, image/jpeg" 
            onChange={handleFileChange} 
            className="hidden" 
            id="file-upload" 
          />
          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
            {file ? (
              <>
                <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
                <span className="font-medium text-gray-900">{file.name}</span>
                <span className="text-sm text-gray-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-12 h-12 text-blue-500 mb-3" />
                <span className="font-medium text-blue-600">Click to upload</span>
                <span className="text-sm text-gray-500 mt-1">PNG, JPG up to 10MB</span>
              </>
            )}
          </label>
        </div>

        {/* Metadata Fields */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Identifier (Anonymized)</label>
            <input 
              type="text" required 
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="e.g. PAT-9824"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Capture Date</label>
            <input 
              type="date" required 
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={captureDate}
              onChange={(e) => setCaptureDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Imaging Center Name</label>
          <input 
            type="text" required 
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={imagingCenter}
            onChange={(e) => setImagingCenter(e.target.value)}
            placeholder="e.g. City General Radiology"
          />
        </div>

        <button 
          type="submit" 
          disabled={loading || !file}
          className={`w-full py-4 rounded-xl font-bold text-white text-lg transition shadow-sm
            ${loading || !file ? 'bg-blue-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-md'}`}
        >
          {loading ? progress : 'Submit for Analysis'}
        </button>

      </form>
    </div>
  );
}
