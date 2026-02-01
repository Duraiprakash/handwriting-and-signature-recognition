"""
Signature verification logic will be implemented here.
"""

import cv2
import numpy as np
from skimage.metrics import structural_similarity as ssim
import base64
import os

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def preprocess_signature(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    height, width = binary.shape
    if height > 0 and width > 0:
        scale_factor = min(400 / width, 400 / height)
        new_width = int(width * scale_factor)
        new_height = int(height * scale_factor)
        resized = cv2.resize(binary, (new_width, new_height), interpolation=cv2.INTER_AREA)
    else:
        resized = binary
    canvas = np.ones((400, 400), dtype=np.uint8) * 255
    y_offset = (400 - resized.shape[0]) // 2
    x_offset = (400 - resized.shape[1]) // 2
    canvas[y_offset:y_offset+resized.shape[0], x_offset:x_offset+resized.shape[1]] = resized
    return canvas

def compare_signatures(img1, img2):
    processed1 = preprocess_signature(img1)
    processed2 = preprocess_signature(img2)
    score, diff = ssim(processed1, processed2, full=True)
    return score

def decode_base64_image(base64_string):
    if ',' in base64_string:
        base64_string = base64_string.split(',')[1]
    image_data = base64.b64decode(base64_string)
    nparr = np.frombuffer(image_data, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def verify_signature_images(ref_path, test_path):
    import cv2
    import numpy as np
    from skimage.metrics import structural_similarity as ssim

    img1 = cv2.imread(ref_path)
    img2 = cv2.imread(test_path)

    print(f"[DEBUG] ref_path: {ref_path}, test_path: {test_path}")
    print(f"[DEBUG] img1: {type(img1)} shape: {getattr(img1, 'shape', None)}")
    print(f"[DEBUG] img2: {type(img2)} shape: {getattr(img2, 'shape', None)}")

    if img1 is None or img2 is None:
        return {'confidence': 0.0, 'result': 'ERROR: Could not load images'}

    # Convert to grayscale
    if len(img1.shape) == 3:
        img1 = cv2.cvtColor(img1, cv2.COLOR_BGR2GRAY)
    if len(img2.shape) == 3:
        img2 = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)

    # Ensure same size
    if img1.shape != img2.shape:
        min_h, min_w = min(img1.shape[0], img2.shape[0]), min(img1.shape[1], img2.shape[1])
        img1 = cv2.resize(img1, (min_w, min_h))
        img2 = cv2.resize(img2, (min_w, min_h))

    try:
        score, _ = ssim(img1, img2, full=True)
    except Exception as e:
        print(f"[DEBUG] SSIM Exception: {e}")
        score = 0.0

    if not isinstance(score, (int, float)) or np.isnan(score):
        score = 0.0

    print(f"[DEBUG] SSIM Score: {score}")

    match = score > 0.98

    return {
        'confidence': round(float(score), 2),
        'result': 'MATCH' if match else 'NO MATCH'
    }
