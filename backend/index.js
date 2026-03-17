const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');
admin.initializeApp();

const db = admin.firestore();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

exports.processXrayUpload = functions.firestore
    .document('xrays/{xrayId}')
    .onCreate(async (snap, context) => {
        const newValue = snap.data();
        const xrayId = context.params.xrayId;
        const imageUrl = newValue.image_url;

        // Note: For a real deployment, the AI service needs an accessible URL for the image or the file directly.
        // Assuming the AI service endpoint /extract-embedding-from-url exists (or download the file and send).
        
        try {
            // In a production scenario, we'd download the file from Firebase Storage
            // using the gs:// URL or signed URL and form-data post to /extract-embedding.
            // Since we cannot run both locally right now easily, here is the orchestrated flow logic:
            
            // 1. Fetch file from storage buffer (mocked concept here)
            // const fileBuffer = await bucket.file(fileName).download();
            // const form = new FormData();
            // form.append('file', fileBuffer[0], { filename: 'xray.png' });
            
            // For now let's assume we post a URL or dummy logic to the AI service
            // const response = await axios.post(`${AI_SERVICE_URL}/extract-embedding`, form, { headers: ... });
            
            // Mocking the embedding extraction for the structure since we don't have python runner locally
            const simulatedEmbedding = new Array(2048).fill(0).map(() => Math.random());
            
            // 2. Save embedding to Firestore
            await db.collection('xrays').doc(xrayId).update({
                embedding_vector: simulatedEmbedding
            });

            // 3. Fetch all previous embeddings
            const allXraysSnapshot = await db.collection('xrays').get();
            const existingEmbeddings = [];
            
            allXraysSnapshot.forEach(doc => {
                if (doc.id !== xrayId && doc.data().embedding_vector) {
                    existingEmbeddings.push(doc.data().embedding_vector);
                }
            });

            // 4. Call Similarity Check
            const similarityResponse = await axios.post(`${AI_SERVICE_URL}/analyze-similarity`, {
                new_embedding: simulatedEmbedding,
                existing_embeddings: existingEmbeddings
            });

            const result = similarityResponse.data;

            // 5. Generate and store Report
            const report = {
                report_id: `rep_${xrayId}`,
                xray_id: xrayId,
                user_id: newValue.user_id,
                risk_level: result.risk_level,
                similar_images_found: result.similar_images_found,
                similarity_scores: result.similarity_scores,
                message: result.message,
                created_at: admin.firestore.FieldValue.serverTimestamp()
            };

            await db.collection('reports').doc(report.report_id).set(report);
            
            return { success: true, report: report };

        } catch (error) {
            console.error('Error processing x-ray upload:', error);
            // Document error state
            await db.collection('reports').doc(`rep_${xrayId}`).set({
                report_id: `rep_${xrayId}`,
                xray_id: xrayId,
                status: 'FAILED',
                error_message: error.message,
                created_at: admin.firestore.FieldValue.serverTimestamp()
            });
            return null;
        }
    });

exports.testEndpoint = functions.https.onRequest((request, response) => {
    response.send("Cloud functions are active and listening.");
});
