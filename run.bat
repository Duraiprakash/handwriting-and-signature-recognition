@echo off
echo Starting Flask Application...
echo.
echo Checking dependencies...
python -c "import flask; import numpy; import cv2; import PIL; print('Core dependencies OK')" 2>nul || (
    echo WARNING: Some dependencies may be missing. Installing from requirements.txt...
    pip install -r requirements.txt
    echo.
)
echo.
echo Starting server at http://localhost:5000
echo Press Ctrl+C to stop the server
echo.
python app.py
