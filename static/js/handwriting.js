// File upload and preview handlers
document.getElementById('hw-file-a').addEventListener('change', function(e) {
    handleFilePreview(e.target.files[0], 'file-a-preview', 'file-a-upload-area');
});

document.getElementById('hw-file-b').addEventListener('change', function(e) {
    handleFilePreview(e.target.files[0], 'file-b-preview', 'file-b-upload-area');
});

function handleFilePreview(file, previewId, uploadAreaId) {
    const preview = document.getElementById(previewId);
    const uploadArea = document.getElementById(uploadAreaId);
    const label = uploadArea.querySelector('.upload-label');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
            preview.classList.add('active');
            label.classList.add('hidden');
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
        preview.classList.remove('active');
        label.classList.remove('hidden');
    }
}

// Drag and drop handlers
['file-a-upload-area', 'file-b-upload-area'].forEach(areaId => {
    const area = document.getElementById(areaId);
    
    area.addEventListener('dragover', (e) => {
        e.preventDefault();
        area.style.backgroundColor = '#f0f0ff';
    });
    
    area.addEventListener('dragleave', () => {
        area.style.backgroundColor = '';
    });
    
    area.addEventListener('drop', (e) => {
        e.preventDefault();
        area.style.backgroundColor = '';
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const input = area.querySelector('input[type="file"]');
            input.files = files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    });
});

// Analyze button handler
document.getElementById('analyze-btn').addEventListener('click', async function() {
    const fileA = document.getElementById('hw-file-a').files[0];
    const fileB = document.getElementById('hw-file-b').files[0];
    const resultSection = document.getElementById('result-section');
    const resultDiv = document.getElementById('hw-result');
    const btn = this;
    
    if (!fileA || !fileB) {
        resultSection.style.display = 'block';
        resultDiv.innerHTML = '<div class="result-failure">Please upload both handwriting samples.</div>';
        return;
    }
    
    // Show loading state
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    resultSection.style.display = 'block';
    resultDiv.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Processing handwriting samples...</div>';
    
    try {
        const formData = new FormData();
        formData.append('file_a', fileA);
        formData.append('file_b', fileB);
        
        const response = await fetch('/analyze_handwriting', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            const prediction = data.prediction || (data.match ? 'MATCH' : 'NO MATCH');
            const confidence = data.confidence || data.score || 'N/A';
            const isMatch = prediction.toUpperCase().includes('MATCH');
            
            resultDiv.innerHTML = `
                <div class="${isMatch ? 'result-success' : 'result-failure'}">
                    <i class="fas fa-${isMatch ? 'check-circle' : 'times-circle'}"></i>
                    ${prediction}
                </div>
                <div class="result-info">
                    <i class="fas fa-chart-line"></i> Confidence: <strong>${confidence}</strong>
                </div>
            `;
        } else {
            resultDiv.innerHTML = `
                <div class="result-failure">
                    <i class="fas fa-exclamation-triangle"></i> ${data.error || 'Analysis failed'}
                </div>
            `;
        }
    } catch (error) {
        resultDiv.innerHTML = `
            <div class="result-failure">
                <i class="fas fa-exclamation-circle"></i> Error: ${error.message}
            </div>
        `;
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-search"></i> Compare Handwriting';
    }
});

