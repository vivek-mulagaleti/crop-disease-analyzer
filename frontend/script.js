/**
 * ============================================================
 * KhetAI — Crop Disease Detector
 * script.js — Frontend Logic
 *
 * HOW THIS FILE WORKS (for beginners):
 * 1. We listen for a user to pick/drag a photo
 * 2. We show a preview of the photo
 * 3. When "Analyze Now" is clicked, we send the photo + language
 *    to our Node.js backend server (running at localhost:3000)
 * 4. The backend calls Google Gemini AI and returns the result
 * 5. We display the result in a nice format on the page
 * ============================================================
 */

// ── Wait for the HTML page to fully load before running our code ──
document.addEventListener('DOMContentLoaded', () => {

  // ──────────────────────────────────────────
  // 1. GRAB ALL HTML ELEMENTS WE NEED
  //    (getElementById finds elements by their id="" attribute)
  // ──────────────────────────────────────────

  const fileInput       = document.getElementById('fileInput');        // Hidden file picker
  const dropZone        = document.getElementById('dropZone');         // Drop area
  const dzIdle          = document.getElementById('dzIdle');           // "Upload" placeholder
  const dzPreview       = document.getElementById('dzPreview');        // Image preview box
  const previewImage    = document.getElementById('previewImage');     // <img> tag for preview
  const removePhotoBtn  = document.getElementById('removePhotoBtn');   // ✕ button on preview
  const languageSelect  = document.getElementById('languageSelect');   // Language dropdown
  const analyzeBtn      = document.getElementById('analyzeBtn');       // "Analyze Now" button
  const analyzeNote     = document.getElementById('analyzeNote');      // Small hint text

  // Cards that appear/disappear
  const loadingCard     = document.getElementById('loadingCard');      // Loading spinner area
  const loadingBar      = document.getElementById('loadingBar');       // Progress bar fill
  const loadingStep     = document.getElementById('loadingStep');      // Step text
  const resultsSection  = document.getElementById('resultsSection');   // Full results area
  const errorCard       = document.getElementById('errorCard');        // Error message area
  const errorMsg        = document.getElementById('errorMsg');         // Error text

  // Inside the results section
  const healthBanner    = document.getElementById('healthBanner');
  const healthIcon      = document.getElementById('healthIcon');
  const healthStatus    = document.getElementById('healthStatus');
  const healthBadge     = document.getElementById('healthBadge');
  const diseaseResult   = document.getElementById('diseaseResult');
  const explanationResult = document.getElementById('explanationResult');
  const treatmentResult = document.getElementById('treatmentResult');
  const confidenceBar   = document.getElementById('confidenceBar');
  const confidenceLabel = document.getElementById('confidenceLabel');
  const fullResponse    = document.getElementById('fullResponse');

  // Action buttons
  const newAnalysisBtn  = document.getElementById('newAnalysisBtn');
  const retryBtn        = document.getElementById('retryBtn');

  // ──────────────────────────────────────────
  // 2. STATE VARIABLES
  //    We keep track of the selected image file
  // ──────────────────────────────────────────

  let selectedFile = null;   // Will hold the File object the user picks

  // ──────────────────────────────────────────
  // 3. IMAGE UPLOAD — FILE INPUT
  //    Triggers when user picks a file via "Browse Photo"
  // ──────────────────────────────────────────

  fileInput.addEventListener('change', (event) => {
    // event.target.files is a list of files; [0] gets the first one
    const file = event.target.files[0];
    if (file) {
      handleImageFile(file);
    }
  });

  // ──────────────────────────────────────────
  // 4. IMAGE UPLOAD — DRAG AND DROP
  //    Lets users drag a photo from their computer
  // ──────────────────────────────────────────

  // When dragging a file over the drop zone — highlight it
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();   // Must call this so 'drop' event fires
    dropZone.classList.add('drag-over');
  });

  // When drag leaves the drop zone — remove highlight
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });

  // When user drops the file
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];   // Get the dropped file
    if (file && file.type.startsWith('image/')) {
      handleImageFile(file);
    } else {
      showTempMessage('Please drop an image file (JPG, PNG, WEBP)');
    }
  });

  // Clicking the drop zone also triggers file picker (when no image loaded)
  dropZone.addEventListener('click', (e) => {
    // Only open file picker if clicking on idle area (not on preview buttons)
    if (!selectedFile && e.target === dropZone) {
      fileInput.click();
    }
  });

  // ──────────────────────────────────────────
  // 5. handleImageFile — Process the chosen image
  //    Called whether user browses or drags a file
  // ──────────────────────────────────────────

  function handleImageFile(file) {
    // Validate file size (max 10MB = 10 * 1024 * 1024 bytes)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      showTempMessage('Image is too large. Please use an image under 10MB.');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showTempMessage('Please select an image file (JPG, PNG, WEBP).');
      return;
    }

    selectedFile = file;   // Store the file so we can send it later

    // FileReader reads the file and converts it to a URL for the <img> tag
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImage.src = e.target.result;   // Set the image source
      showPreview();   // Switch to preview mode
    };
    reader.readAsDataURL(file);   // Start reading the file
  }

  // ──────────────────────────────────────────
  // 6. Show / Hide Preview
  // ──────────────────────────────────────────

  function showPreview() {
    dzIdle.classList.add('hidden');       // Hide the upload placeholder
    dzPreview.classList.remove('hidden'); // Show the image preview
    enableAnalyzeButton();                // Enable the Analyze button
  }

  function hidePreview() {
    dzIdle.classList.remove('hidden');    // Show upload placeholder again
    dzPreview.classList.add('hidden');    // Hide preview
    previewImage.src = '';
    selectedFile = null;                  // Clear stored file
    fileInput.value = '';                 // Reset file input
    disableAnalyzeButton();               // Disable Analyze button
  }

  // Remove photo button (✕ on preview)
  removePhotoBtn.addEventListener('click', (e) => {
    e.stopPropagation();   // Don't bubble up to the drop zone
    hidePreview();
  });

  // ──────────────────────────────────────────
  // 7. Enable / Disable Analyze Button
  // ──────────────────────────────────────────

  function enableAnalyzeButton() {
    analyzeBtn.disabled = false;
    analyzeNote.textContent = 'Ready! Click to get your crop analysis.';
    analyzeNote.style.color = 'var(--leaf)';
  }

  function disableAnalyzeButton() {
    analyzeBtn.disabled = true;
    analyzeNote.textContent = 'Please upload a photo first.';
    analyzeNote.style.color = '';
  }

  // ──────────────────────────────────────────
  // 8. ANALYZE BUTTON CLICK — Send to Backend
  // ──────────────────────────────────────────

  analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) return;   // Safety check

    const language = languageSelect.value;   // e.g. "Hindi", "English"

    // Show loading, hide main card and any old results
    showLoading();

    try {
      // ── Build the request body ──
      // FormData lets us send files + text together in one request
      const formData = new FormData();
      formData.append('image', selectedFile);       // The crop photo
      formData.append('language', language);         // Selected language

      // ── Send to our Node.js backend ──
      // fetch() makes an HTTP request to the given URL
      // 'http://localhost:3000/analyze' is where our server listens
      updateLoadingStep('Uploading image to server…', 30);

      const response = await fetch('http://localhost:3000/analyze', {
        method: 'POST',      // POST because we're sending data
        body: formData,      // The image + language
        // Note: Do NOT set Content-Type header for FormData;
        // the browser sets it automatically with the correct boundary
      });

      updateLoadingStep('AI is analyzing your crop…', 65);

      // Check if server returned an error status (like 500)
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server returned an error');
      }

      // Parse the JSON response from our server
      const data = await response.json();

      updateLoadingStep('Processing results…', 90);

      // Small delay so user sees the progress bar complete
      await sleep(500);

      // Show the results!
      displayResults(data);

    } catch (error) {
      // Something went wrong — show the error card
      console.error('Analysis error:', error);
      showError(error.message);
    }
  });

  // ──────────────────────────────────────────
  // 9. displayResults — Show the AI analysis
  // ──────────────────────────────────────────

  function displayResults(data) {
    // data comes from our server, which got it from Gemini
    // Expected: { health, disease, explanation, treatment, confidence, rawText }

    const health = (data.health || 'unknown').toLowerCase();

    // ── Health Status Banner ──
    healthBanner.className = 'health-banner';   // Reset classes
    if (health.includes('healthy') || health.includes('good')) {
      healthBanner.classList.add('healthy');
      healthIcon.textContent = '✅';
      healthStatus.textContent = 'Healthy';
      healthBadge.textContent = 'Good';
    } else if (health.includes('disease') || health.includes('unhealthy') || health.includes('infected')) {
      healthBanner.classList.add('diseased');
      healthIcon.textContent = '⚠️';
      healthStatus.textContent = 'Disease Detected';
      healthBadge.textContent = 'Needs Care';
    } else {
      healthBanner.classList.add('unknown');
      healthIcon.textContent = '🔍';
      healthStatus.textContent = data.health || 'Analysis Complete';
      healthBadge.textContent = 'Review';
    }

    // ── Disease Name ──
    diseaseResult.textContent = data.disease || 'No specific disease identified';

    // ── Explanation ──
    explanationResult.textContent = data.explanation || 'See full response below for details.';

    // ── Treatment — format as list if possible ──
    const treatment = data.treatment || 'See full response below.';
    // If treatment has numbered points or newlines, convert to list items
    if (treatment.includes('\n') || /\d+\./.test(treatment)) {
      const items = treatment.split('\n').filter(line => line.trim());
      treatmentResult.innerHTML = items
        .map(item => `<p style="margin-bottom:6px">• ${item.replace(/^\d+\.\s*/, '')}</p>`)
        .join('');
    } else {
      treatmentResult.textContent = treatment;
    }

    // ── Confidence Bar ──
    const conf = parseConfidence(data.confidence || '');
    confidenceBar.style.width = conf.percent + '%';
    // Color based on confidence: green=high, yellow=medium, red=low
    if (conf.value >= 70) {
      confidenceBar.style.background = 'linear-gradient(90deg, var(--leaf), var(--leaf-light))';
    } else if (conf.value >= 40) {
      confidenceBar.style.background = 'linear-gradient(90deg, var(--wheat), var(--wheat-light))';
    } else {
      confidenceBar.style.background = 'linear-gradient(90deg, #c0392b, #e74c3c)';
    }
    confidenceLabel.textContent = data.confidence || 'Not specified';

    // ── Full Raw Response ──
    fullResponse.textContent = data.rawText || 'No raw response available.';

    // ── Switch UI to show results ──
    loadingCard.classList.add('hidden');
    resultsSection.classList.remove('hidden');

    // Scroll results into view smoothly
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ──────────────────────────────────────────
  // 10. parseConfidence — Extract a number from confidence text
  //     e.g. "High (85%)" → { value: 85, percent: 85 }
  //          "Medium"     → { value: 60, percent: 60 }
  // ──────────────────────────────────────────

  function parseConfidence(confText) {
    const text = confText.toLowerCase();
    // Try to find a % number
    const match = text.match(/(\d+)/);
    if (match) {
      const val = parseInt(match[1]);
      return { value: val, percent: Math.min(val, 100) };
    }
    // Map words to numbers
    if (text.includes('high'))   return { value: 85, percent: 85 };
    if (text.includes('medium')) return { value: 60, percent: 60 };
    if (text.includes('low'))    return { value: 30, percent: 30 };
    return { value: 50, percent: 50 };
  }

  // ──────────────────────────────────────────
  // 11. Loading / Error UI helpers
  // ──────────────────────────────────────────

  function showLoading() {
    // Hide main card, show loading card
    document.querySelector('.main-card').classList.add('hidden');
    resultsSection.classList.add('hidden');
    errorCard.classList.add('hidden');
    loadingCard.classList.remove('hidden');

    // Animate progress bar
    loadingBar.style.width = '0%';
    updateLoadingStep('Connecting to AI…', 10);
  }

  // Updates progress bar and step text
  function updateLoadingStep(text, percent) {
    loadingStep.textContent = text;
    loadingBar.style.width = percent + '%';
  }

  function showError(message) {
    loadingCard.classList.add('hidden');
    document.querySelector('.main-card').classList.remove('hidden');
    errorCard.classList.remove('hidden');
    errorMsg.textContent = message || 'An unknown error occurred. Please try again.';
    errorCard.scrollIntoView({ behavior: 'smooth' });
  }

  // ──────────────────────────────────────────
  // 12. Reset / New Analysis buttons
  // ──────────────────────────────────────────

  function resetToStart() {
    // Hide results/loading/error, show main card
    resultsSection.classList.add('hidden');
    loadingCard.classList.add('hidden');
    errorCard.classList.add('hidden');
    document.querySelector('.main-card').classList.remove('hidden');
    hidePreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  newAnalysisBtn.addEventListener('click', resetToStart);
  retryBtn.addEventListener('click', resetToStart);

  // ──────────────────────────────────────────
  // 13. Utility Functions
  // ──────────────────────────────────────────

  // sleep: pause for a given number of milliseconds
  // Used for smooth loading UX
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // showTempMessage: briefly show a message (like a toast notification)
  function showTempMessage(msg) {
    const toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = `
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      background: #2c1a0e; color: #f0c060; padding: 12px 24px;
      border-radius: 9999px; font-size: 0.88rem; font-weight: 500;
      z-index: 9999; box-shadow: 0 8px 24px rgba(0,0,0,0.2);
      animation: fadeIn 0.3s ease;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }

}); // end DOMContentLoaded
