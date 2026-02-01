import os
import webbrowser
from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
from modules.signature import verify_signature_images

UPLOAD_FOLDER = 'static/uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/')
@app.route('/admin')
def admin():
    return render_template('admin.html')

@app.route('/signature-validation')
def signature_validation():
    return render_template('signature-validation.html')

@app.route('/handwriting-recognition')
def handwriting_recognition():
    return render_template('handwriting-recognition.html')

@app.route('/analyze_handwriting', methods=['POST'])
def analyze_handwriting():
    print("FILES RECEIVED:", request.files)  # Debug log
    if 'file_a' not in request.files or 'file_b' not in request.files:
        return jsonify({'success': False, 'error': 'Both handwriting images required.'}), 400
    file_a = request.files['file_a']
    file_b = request.files['file_b']
    if file_a.filename == '' or file_b.filename == '':
        return jsonify({'success': False, 'error': 'No file selected.'}), 400

    save_path_a = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(file_a.filename))
    save_path_b = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(file_b.filename))
    file_a.save(save_path_a)
    file_b.save(save_path_b)
    
    # Accurate prediction using compare_images from HandwritingProcessor
    from modules.handwriting import HandwritingProcessor
    with open(save_path_a, 'rb') as fa:
        content_a = fa.read()
    with open(save_path_b, 'rb') as fb:
        content_b = fb.read()
    processor = HandwritingProcessor()
    features_a = processor.process_image(content_a)
    features_b = processor.process_image(content_b)
    similarity = processor.compare_images(features_a, features_b)
    match = similarity > processor.similarity_threshold
    result = {
        'success': True,
        'prediction': 'MATCH' if match else 'NO MATCH',
        'confidence': round(float(similarity), 2)
    }
    return jsonify(result)

@app.route('/verify_signature', methods=['POST'])
def signature_verification():
    if 'ref' not in request.files or 'test' not in request.files:
        return jsonify({'success': False, 'error': 'Both reference and test images required.'}), 400
    ref = request.files['ref']
    test = request.files['test']
    if ref.filename == '' or test.filename == '':
        return jsonify({'success': False, 'error': 'Missing filename(s).'}), 400
    ref_path = os.path.join(app.config['UPLOAD_FOLDER'], 'ref_' + secure_filename(ref.filename))
    test_path = os.path.join(app.config['UPLOAD_FOLDER'], 'test_' + secure_filename(test.filename))
    ref.save(ref_path)
    test.save(test_path)
    result = verify_signature_images(ref_path, test_path)
    result['success'] = True
    return jsonify(result)

if __name__ == '__main__':
    import threading
    def open_browser():
        webbrowser.open('http://localhost:5000')
    threading.Timer(1, open_browser).start()
    app.run(port=5000, debug=True)
