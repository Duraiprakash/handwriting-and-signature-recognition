document.getElementById('hw-form').onsubmit = async function(e) {
    e.preventDefault();
    let fileA = document.getElementById('hw-file-a').files[0];
    let fileB = document.getElementById('hw-file-b').files[0];
    if (!fileA || !fileB) {
        document.getElementById('hw-result').innerHTML = '<span class="text-danger">Please upload both images.</span>';
        return;
    }
    let fd = new FormData();
    fd.append('file_a', fileA);
    fd.append('file_b', fileB);
    let resp = await fetch('/analyze_handwriting', {method: 'POST', body: fd});
    let data = await resp.json();
    if (data.success)
        document.getElementById('hw-result').innerHTML = `<b>${data.prediction ?? (data.match ? 'MATCH' : 'NO MATCH')}</b> <small>(Confidence: ${data.confidence ?? data.score})</small>`;
    else
        document.getElementById('hw-result').innerHTML = `<span class='text-danger'>${data.error}</span>`;
}

document.getElementById('sig-form').onsubmit = async function(e) {
    e.preventDefault();
    let ref = document.getElementById('sig-ref').files[0];
    let test = document.getElementById('sig-test').files[0];
    if (!ref || !test) { document.getElementById('sig-result').innerHTML = '<span class="text-danger">Both files required!</span>'; return; }
    let fd = new FormData(); fd.append('ref', ref); fd.append('test', test);
    let resp = await fetch('/verify_signature', {method: 'POST', body: fd});
    let data = await resp.json();
    if (data.result) {
        document.getElementById('sig-result').innerHTML = `<b>${data.result}</b> <small>(Confidence: ${data.confidence})</small>`;
    } else {
        document.getElementById('sig-result').innerHTML = `<span class='text-danger'>${data.error}</span>`;
    }
}
