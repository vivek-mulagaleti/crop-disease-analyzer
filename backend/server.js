/**
 * ============================================================
 * KhetAI — Crop Disease Detector
 * server.js — Node.js + Express Backend
 *
 * HOW THIS FILE WORKS (for beginners):
 * 1. We start a web server on your computer at port 3000
 * 2. The frontend sends us a crop photo + language selection
 * 3. We forward the image to Google Gemini AI with a special prompt
 * 4. Gemini returns a text analysis of the crop
 * 5. We parse that text and send a clean JSON response back
 *    to the frontend
 * ============================================================
 */

// ── Load Environment Variables ──
// dotenv reads your .env file and puts the values in process.env
// MUST be called at the very top, before anything else
require('dotenv').config();

// ── Import Required Packages ──
const express    = require('express');   // Web server framework
const multer     = require('multer');    // Handles file uploads
const cors       = require('cors');      // Allows frontend to talk to backend
const fs         = require('fs');        // File system (read/write files)
const path       = require('path');      // Work with file paths
const { GoogleGenerativeAI } = require('@google/generative-ai');  // Gemini SDK

// ── Initialize Express App ──
const app = express();

// ── Configuration ──
const PORT = process.env.PORT || 3000;          // Server port (default: 3000)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;  // Your Gemini API key

// Safety check: make sure the API key exists
if (!GEMINI_API_KEY) {
  console.error('\n❌ ERROR: GEMINI_API_KEY is missing from your .env file!');
  console.error('   Please add GEMINI_API_KEY=your_key_here to your .env file\n');
  process.exit(1);   // Stop the server
}

// ── Initialize Google Gemini AI ──
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// ── Middleware Setup ──

// cors() allows requests from your frontend (different port)
// Without this, browsers would block the requests for security
app.use(cors({
  origin: '*',   // In production, replace with your actual frontend URL
  methods: ['GET', 'POST'],
}));

// Parse JSON bodies in requests
app.use(express.json());

// Serve static files from the frontend folder
// This lets you open index.html by visiting http://localhost:3000
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── Multer Setup — File Upload Handler ──
// Multer processes multipart/form-data (the format for file uploads)

// Store uploaded files temporarily in the 'uploads/' folder
const upload = multer({
  dest: 'uploads/',   // Temporary storage folder (auto-created)
  limits: {
    fileSize: 10 * 1024 * 1024,   // Max 10MB per file
  },
  fileFilter: (req, file, callback) => {
    // Only allow image files
    if (file.mimetype.startsWith('image/')) {
      callback(null, true);    // Accept the file
    } else {
      callback(new Error('Only image files are allowed'), false);  // Reject
    }
  }
});

// ─────────────────────────────────────────────────
// ROUTE: POST /analyze
// This is the main endpoint the frontend calls
// ─────────────────────────────────────────────────

app.post('/analyze', upload.single('image'), async (req, res) => {
  // upload.single('image') processes the uploaded file
  // The file is now at req.file
  // Other form fields (like language) are at req.body

  // Store the file path so we can delete it after processing
  let uploadedFilePath = null;

  try {
    // ── Step 1: Validate the request ──
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const language = req.body.language || 'English';
    uploadedFilePath = req.file.path;  // e.g., "uploads/abc123def"

    console.log(`\n📸 Received image: ${req.file.originalname}`);
    console.log(`🌐 Language: ${language}`);
    console.log(`📁 Temp file: ${uploadedFilePath}`);

    // ── Step 2: Read the image file as Base64 ──
    // Gemini API needs images as base64-encoded strings
    const imageBuffer = fs.readFileSync(uploadedFilePath);  // Read as binary
    const base64Image = imageBuffer.toString('base64');     // Convert to base64 text
    const mimeType    = req.file.mimetype;                  // e.g., "image/jpeg"

    // ── Step 3: Build the prompt for Gemini ──
    // This is the instruction we give to the AI
    const prompt = `
You are an expert agricultural scientist and plant pathologist specializing in crop diseases.

Analyze this crop leaf image carefully and provide a detailed health assessment.

Provide your response in the following EXACT JSON format (no extra text, just valid JSON):
{
  "health": "Healthy" or "Disease Detected" or "Uncertain",
  "disease": "Name of disease or condition, or 'None' if healthy",
  "explanation": "Simple 2-3 sentence explanation a farmer can understand",
  "treatment": "Step-by-step treatment or prevention advice (numbered points)",
  "confidence": "High (80-95%)" or "Medium (50-79%)" or "Low (below 50%)"
}

Important rules:
- Keep language VERY SIMPLE so a farmer with basic education can understand
- Be specific about the disease if you detect one
- For treatment, give practical advice using locally available solutions when possible
- If you cannot clearly identify the crop or disease, say "Uncertain"
- Respond ENTIRELY in this language: ${language}
`;

    console.log('🤖 Sending image to Gemini AI…');

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      }
    };

    // Send both the image and the text prompt to Gemini
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const rawText = response.text();   // The AI's text response

    console.log('✅ Gemini response received');
    console.log('📝 Raw AI response:', rawText.substring(0, 200) + '…');

    // ── Step 5: Parse Gemini's JSON response ──
    let parsedData = {};

    try {
      // Remove markdown code fences if Gemini wrapped the JSON in ```json ... ```
      const cleanText = rawText
        .replace(/```json\n?/gi, '')
        .replace(/```\n?/gi, '')
        .trim();

      parsedData = JSON.parse(cleanText);
    } catch (parseError) {
      // If JSON parsing fails, extract information from plain text
      console.warn('⚠️  JSON parse failed, extracting from plain text');
      parsedData = extractFromPlainText(rawText);
    }

    // ── Step 6: Send the result back to the frontend ──
    const responsePayload = {
      health:      parsedData.health      || 'Analysis Complete',
      disease:     parsedData.disease     || 'See full response',
      explanation: parsedData.explanation || 'See full response below',
      treatment:   parsedData.treatment   || 'See full response below',
      confidence:  parsedData.confidence  || 'Medium',
      rawText:     rawText,               // Always include the full response
    };

    console.log(`✅ Sending result: ${responsePayload.health}\n`);
    res.json(responsePayload);

  } catch (error) {
    // ── Error Handling ──
    console.error('❌ Analysis error:', error.message);

    // Give a helpful error message based on what went wrong
    let userMessage = 'Analysis failed. Please try again.';

    if (error.message.includes('API_KEY')) {
      userMessage = 'Invalid Gemini API key. Please check your .env file.';
    } else if (error.message.includes('quota') || error.message.includes('429')) {
      userMessage = 'API quota exceeded. Please wait a moment and try again.';
    } else if (error.message.includes('network') || error.message.includes('fetch')) {
      userMessage = 'Network error. Please check your internet connection.';
    } else if (error.message.includes('image')) {
      userMessage = 'Could not process the image. Please try a clearer photo.';
    }

    res.status(500).json({ error: userMessage, details: error.message });

  } finally {
    // ── Cleanup: Delete the temporary uploaded file ──
    // This runs whether we succeeded or failed
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      fs.unlinkSync(uploadedFilePath);
      console.log('🗑️  Temp file deleted');
    }
  }
});

// ─────────────────────────────────────────────────
// HELPER: extractFromPlainText
// If Gemini doesn't return valid JSON, we try to
// pull out key information from plain text
// ─────────────────────────────────────────────────
function extractFromPlainText(text) {
  const lower = text.toLowerCase();

  // Determine health status from keywords in the response
  let health = 'Analysis Complete';
  if (lower.includes('healthy') && !lower.includes('unhealthy')) {
    health = 'Healthy';
  } else if (lower.includes('disease') || lower.includes('infected') ||
             lower.includes('blight') || lower.includes('rust') ||
             lower.includes('rot') || lower.includes('spot')) {
    health = 'Disease Detected';
  }

  return {
    health:      health,
    disease:     'See full response below',
    explanation: 'The AI provided a detailed response. Please read the full response below.',
    treatment:   'Please refer to the full AI response below for treatment recommendations.',
    confidence:  'Medium',
  };
}

// ─────────────────────────────────────────────────
// ROUTE: GET / — Health check endpoint
// Visit http://localhost:3000/health to verify server is running
// ─────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'KhetAI server is running!',
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────
// Handle Multer errors (e.g., file too large)
// ─────────────────────────────────────────────────
app.use((error, req, res, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Image file is too large. Maximum size is 10MB.' });
  }
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({ error: 'Only image files (JPG, PNG, WEBP) are allowed.' });
  }
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// ─────────────────────────────────────────────────
// START THE SERVER
// ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n🌿 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌾  KhetAI — Crop Disease Detector');
  console.log('🌿 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`✅ Server running at: http://localhost:${PORT}`);
  console.log(`🔑 Gemini API Key:    ${GEMINI_API_KEY ? '✓ Found' : '✗ MISSING!'}`);
  console.log('📂 Upload folder:    uploads/ (auto-created)');
  console.log('\n   Open http://localhost:3000 in your browser');
  console.log('🌿 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});

// Create uploads folder if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}