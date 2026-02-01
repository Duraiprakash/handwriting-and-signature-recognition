# Unified Handwriting & Signature Flask App

## Features
- Handwriting Detection: Upload an image to test handwriting analysis (returns mock match/confidence).
- Signature Verification: Upload reference and test images, get verification result (mock similarity/match).

## Setup
```sh
pip install -r requirements.txt
python app.py
```

App opens at http://localhost:5000

## Project Structure
- All logic in `modules/`
- Static files in `static/`
- One HTML page in `templates/index.html`

You can extend the backend logic with real ML models if needed.
