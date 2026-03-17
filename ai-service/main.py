from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import numpy as np
import json

from utils import process_image, calculate_similarity, get_risk_level

app = FastAPI(title="X-Ray Misuse Detection AI Service")

# Allow all CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EmbeddingResponse(BaseModel):
    embedding: List[float]

class SimilarityRequest(BaseModel):
    new_embedding: List[float]
    existing_embeddings: List[List[float]] # List of embeddings to compare against

class SimilarityResponse(BaseModel):
    risk_level: str
    similar_images_found: int
    similarity_scores: List[float]
    message: str

@app.get("/")
def read_root():
    return {"message": "AI Analysis Service API is running"}

@app.post("/extract-embedding", response_model=EmbeddingResponse)
async def extract_embedding(file: UploadFile = File(...)):
    """Upload an image and return its ResNet50 embedding vector."""
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    contents = await file.read()
    try:
        embedding = process_image(contents)
        # Return as list for JSON serialization
        return {"embedding": embedding.tolist()}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error during processing")

@app.post("/analyze-similarity", response_model=SimilarityResponse)
def analyze_similarity(request: SimilarityRequest):
    """Compare a new embedding against existing embeddings and return risk report."""
    new_embed = np.array(request.new_embedding)
    
    if not request.existing_embeddings:
        return {
            "risk_level": "LOW",
            "similar_images_found": 0,
            "similarity_scores": [],
            "message": "No existing images to compare against. No suspicious similarity."
        }

    scores = []
    similar_found = 0
    highest_risk = "LOW"
    
    for ext_embed_list in request.existing_embeddings:
        ext_embed = np.array(ext_embed_list)
        sim = calculate_similarity(new_embed, ext_embed)
        scores.append(round(sim, 4))
        
        if sim > 0.85:
            similar_found += 1
            highest_risk = "HIGH"
        elif sim >= 0.60 and highest_risk == "LOW":
            highest_risk = "MEDIUM"

    message = "Potential reuse detected" if highest_risk == "HIGH" else "No suspicious similarity"

    return {
        "risk_level": highest_risk,
        "similar_images_found": similar_found,
        "similarity_scores": scores,
        "message": message
    }
