import cv2
import numpy as np
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io

# Load pretrained ResNet50 and remove the final classification layer
class ResNetFeatureExtractor(nn.Module):
    def __init__(self):
        super(ResNetFeatureExtractor, self).__init__()
        resnet = models.resnet50(pretrained=True)
        # Remove the fully connected layer
        self.features = nn.Sequential(*list(resnet.children())[:-1])
        self.eval() # Set to evaluation mode

    def forward(self, x):
        x = self.features(x)
        return x.view(x.size(0), -1)

# Initialize the model globally
feature_extractor = ResNetFeatureExtractor()

# Define standard image transformations for ResNet50
preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

def process_image(file_bytes: bytes) -> np.ndarray:
    """Read image bytes and return normalized embedding vector."""
    try:
        # Load image with PIL
        image = Image.open(io.BytesIO(file_bytes)).convert('RGB')
        
        # Preprocess
        input_tensor = preprocess(image)
        input_batch = input_tensor.unsqueeze(0) # create a mini-batch as expected by the model

        # Extract features
        with torch.no_grad():
            output = feature_extractor(input_batch)
        
        # Convert to numpy array
        embedding = output.numpy().flatten()
        return embedding
    except Exception as e:
        raise ValueError(f"Image processing failed: {str(e)}")

def calculate_similarity(embed1: np.ndarray, embed2: np.ndarray) -> float:
    """Calculate cosine similarity between two embeddings."""
    dot_product = np.dot(embed1, embed2)
    norm1 = np.linalg.norm(embed1)
    norm2 = np.linalg.norm(embed2)
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
        
    return float(dot_product / (norm1 * norm2))

def get_risk_level(similarity: float) -> str:
    """Return risk classification based on thresholds."""
    if similarity > 0.85:
        return "HIGH"
    elif similarity >= 0.60:
        return "MEDIUM"
    else:
        return "LOW"
