// File upload and preview handlers
document.getElementById('sig-ref').addEventListener('change', function(e) {
    handleFilePreview(e.target.files[0], 'ref-preview', 'ref-upload-area');
});

document.getElementById('sig-test').addEventListener('change', function(e) {
    handleFilePreview(e.target.files[0], 'test-preview', 'test-upload-area');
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
['ref-upload-area', 'test-upload-area'].forEach(areaId => {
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

// Validation button handler
document.getElementById('validate-btn').addEventListener('click', async function() {
    const refFile = document.getElementById('sig-ref').files[0];
    const testFile = document.getElementById('sig-test').files[0];
    const resultSection = document.getElementById('result-section');
    const resultDiv = document.getElementById('sig-result');
    const btn = this;
    
    if (!refFile || !testFile) {
        resultSection.style.display = 'block';
        resultDiv.innerHTML = '<div class="result-failure">Please upload both reference and test signatures.</div>';
        return;
    }
    
    // Show loading state
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validating...';
    resultSection.style.display = 'block';
    resultDiv.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Processing signatures...</div>';
    
    try {
        const formData = new FormData();
        formData.append('ref', refFile);
        formData.append('test', testFile);
        
        const response = await fetch('/verify_signature', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success && data.result) {
            const isMatch = data.result.toLowerCase().includes('match') || data.match;
            const confidence = data.confidence || data.score || 'N/A';
            
            resultDiv.innerHTML = `
                <div class="${isMatch ? 'result-success' : 'result-failure'}">
                    <i class="fas fa-${isMatch ? 'check-circle' : 'times-circle'}"></i>
                    ${data.result}
                </div>
                <div class="result-info">
                    <i class="fas fa-chart-line"></i> Confidence: <strong>${confidence}</strong>
                </div>
            `;
        } else {
            resultDiv.innerHTML = `
                <div class="result-failure">
                    <i class="fas fa-exclamation-triangle"></i> ${data.error || 'Validation failed'}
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
        btn.innerHTML = '<i class="fas fa-check-circle"></i> Validate Signatures';
    }
});

