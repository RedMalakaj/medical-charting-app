// Application State
let currentUser = null;
let currentToken = null;
let currentLanguage = 'en';
let recognition = null;
let currentField = null;

// Translation dictionary
const translations = {
    en: {
        listening: 'Listening...',
        speechNotSupported: 'Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.',
        speechError: 'Speech recognition error. Please try again.',
        noSpeechDetected: 'No speech detected. Please try again.'
    },
    es: {
        listening: 'Escuchando...',
        speechNotSupported: 'El reconocimiento de voz no está soportado en este navegador. Por favor use Chrome, Edge o Safari.',
        speechError: 'Error en el reconocimiento de voz. Por favor intente de nuevo.',
        noSpeechDetected: 'No se detectó habla. Por favor intente de nuevo.'
    }
};

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    checkSession();
    setupEventListeners();
    initializeSpeechRecognition();
    setupLanguageSelector();
}

// Check if user is already logged in
async function checkSession() {
    try {
        const response = await fetch('/api/session');
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;

            // Redirect admin users to admin page
            if (currentUser.role === 'admin') {
                window.location.href = '/admin';
                return;
            }

            showDashboard();
        }
    } catch (error) {
        console.log('No active session');
    }
}

// Event Listeners
function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Dashboard actions
    document.getElementById('new-chart-btn').addEventListener('click', showChartingScreen);
    document.getElementById('generate-token-btn').addEventListener('click', generateToken);
    document.getElementById('copy-token-btn')?.addEventListener('click', copyToken);

    // Token validation
    document.getElementById('token-form').addEventListener('submit', handleTokenValidation);

    // Back to dashboard
    document.getElementById('back-to-dashboard-btn').addEventListener('click', showDashboard);

    // SOAP form
    document.getElementById('soap-form').addEventListener('submit', handleSaveChart);
    document.getElementById('preview-btn').addEventListener('click', showPreview);

    // Modal controls
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    document.getElementById('print-btn').addEventListener('click', () => {
        window.print();
    });

    // Speech-to-text buttons
    document.querySelectorAll('.btn-speech').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.getAttribute('data-target');
            startSpeechRecognition(targetId);
        });
    });
}

// Initialize Speech Recognition
function initializeSpeechRecognition() {
    // Check for browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.warn('Speech recognition not supported');
        document.querySelectorAll('.btn-speech').forEach(btn => {
            btn.disabled = true;
            btn.title = translations[currentLanguage].speechNotSupported;
        });
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
        document.getElementById('speech-indicator').classList.add('active');
        document.querySelector(`[data-target="${currentField}"]`)?.classList.add('recording');
    };

    recognition.onend = () => {
        document.getElementById('speech-indicator').classList.remove('active');
        document.querySelector(`[data-target="${currentField}"]`)?.classList.remove('recording');
    };

    recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }

        const targetElement = document.getElementById(currentField);
        if (targetElement) {
            const currentValue = targetElement.value;
            const newValue = currentValue + finalTranscript;
            targetElement.value = newValue;
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        showError('speech-error', translations[currentLanguage].speechError);
        stopSpeechRecognition();
    };
}

// Start speech recognition for a specific field
function startSpeechRecognition(fieldId) {
    if (!recognition) {
        alert(translations[currentLanguage].speechNotSupported);
        return;
    }

    // If already recording, stop
    if (currentField) {
        stopSpeechRecognition();
        return;
    }

    currentField = fieldId;

    // Set language based on selection
    const languageSelect = document.getElementById('language-select');
    const lang = languageSelect?.value || 'en';

    if (lang === 'en' || lang === 'both') {
        recognition.lang = 'en-US';
    } else if (lang === 'es') {
        recognition.lang = 'es-ES';
    }

    try {
        recognition.start();
    } catch (error) {
        console.error('Error starting recognition:', error);
    }
}

// Stop speech recognition
function stopSpeechRecognition() {
    if (recognition && currentField) {
        recognition.stop();
        currentField = null;
    }
}

// Language selector
function setupLanguageSelector() {
    const languageSelect = document.getElementById('language-select');
    if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
            currentLanguage = e.target.value === 'es' ? 'es' : 'en';
            updateLanguageLabels();
        });
    }
}

// Update language labels
function updateLanguageLabels() {
    const elements = document.querySelectorAll('[data-en][data-es]');
    elements.forEach(el => {
        if (currentLanguage === 'es' && el.dataset.es) {
            el.textContent = el.dataset.es;
        } else if (el.dataset.en) {
            el.textContent = el.dataset.en;
        }
    });

    // Update speech indicator
    const indicator = document.querySelector('#speech-indicator span:last-child');
    if (indicator) {
        indicator.textContent = translations[currentLanguage].listening;
    }
}

// Login handler
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = data.user;

            // Redirect admin users to admin page
            if (currentUser.role === 'admin') {
                window.location.href = '/admin';
                return;
            }

            showDashboard();
            document.getElementById('login-form').reset();
            hideError('login-error');
        } else {
            showError('login-error', data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('login-error', 'Network error. Please try again.');
    }
}

// Logout handler
async function handleLogout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        currentUser = null;
        currentToken = null;
        showScreen('login-screen');
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// Generate patient token
async function generateToken() {
    try {
        const response = await fetch('/api/patient-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (response.ok) {
            document.getElementById('token-value').textContent = data.token;
            document.getElementById('token-display').style.display = 'block';
        } else {
            // Check if it's an authentication error
            if (response.status === 401) {
                alert('Session expired. Please log in again.');
                handleLogout();
            } else {
                alert(data.error || 'Failed to generate token. Please try again.');
            }
        }
    } catch (error) {
        console.error('Token generation error:', error);
        alert('Network error. Please make sure the server is running and try again.');
    }
}

// Copy token to clipboard
function copyToken() {
    const tokenValue = document.getElementById('token-value').textContent;
    navigator.clipboard.writeText(tokenValue).then(() => {
        const btn = document.getElementById('copy-token-btn');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    });
}

// Validate patient token
async function handleTokenValidation(e) {
    e.preventDefault();

    const token = document.getElementById('patient-token').value.trim();

    try {
        const response = await fetch('/api/validate-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
        });

        const data = await response.json();

        if (response.ok) {
            currentToken = token;
            document.getElementById('token-validation').style.display = 'none';
            document.getElementById('soap-form-container').style.display = 'block';
            hideError('token-error');

            // Pre-fill provider information
            document.getElementById('provider-name').value = currentUser.name;
            document.getElementById('provider-npi').value = currentUser.npi;

            // Set today's date as default visit date
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('visit-date').value = today;
        } else {
            showError('token-error', data.error || 'Invalid token');
        }
    } catch (error) {
        console.error('Token validation error:', error);
        showError('token-error', 'Network error. Please try again.');
    }
}

// Save chart
async function handleSaveChart(e) {
    e.preventDefault();

    const chartData = collectChartData();

    try {
        const response = await fetch('/api/save-chart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                token: currentToken,
                chartData
            })
        });

        const data = await response.json();

        if (response.ok) {
            showSuccess('save-success', 'Chart saved successfully!');
            setTimeout(() => {
                showDashboard();
                resetChartForm();
            }, 2000);
        } else {
            showError('save-error', data.error || 'Failed to save chart');
        }
    } catch (error) {
        console.error('Save chart error:', error);
        showError('save-error', 'Network error. Please try again.');
    }
}

// Collect all chart data
function collectChartData() {
    return {
        patientInfo: {
            name: document.getElementById('patient-name').value,
            dob: document.getElementById('dob').value,
            mrn: document.getElementById('mrn').value,
            visitDate: document.getElementById('visit-date').value
        },
        subjective: {
            chiefComplaint: document.getElementById('chief-complaint').value,
            hpi: document.getElementById('hpi').value,
            ros: document.getElementById('ros').value,
            pmh: document.getElementById('pmh').value,
            medications: document.getElementById('medications').value,
            allergies: document.getElementById('allergies').value,
            socialHistory: document.getElementById('social-history').value,
            familyHistory: document.getElementById('family-history').value
        },
        objective: {
            vitals: {
                bp: document.getElementById('bp').value,
                hr: document.getElementById('hr').value,
                rr: document.getElementById('rr').value,
                temp: document.getElementById('temp').value,
                spo2: document.getElementById('spo2').value,
                weight: document.getElementById('weight').value
            },
            physicalExam: document.getElementById('physical-exam').value
        },
        assessment: {
            primaryDiagnosis: document.getElementById('primary-diagnosis').value,
            differential: document.getElementById('differential').value,
            assessmentNotes: document.getElementById('assessment-notes').value
        },
        plan: {
            diagnostics: document.getElementById('diagnostics').value,
            treatment: document.getElementById('treatment').value,
            education: document.getElementById('education').value,
            followup: document.getElementById('followup').value,
            prescriptions: document.getElementById('prescriptions').value
        },
        provider: {
            name: document.getElementById('provider-name').value,
            npi: document.getElementById('provider-npi').value
        },
        language: document.getElementById('language-select').value,
        timestamp: new Date().toISOString()
    };
}

// Show chart preview
function showPreview() {
    const chartData = collectChartData();
    const previewContent = generatePreviewHTML(chartData);
    document.getElementById('preview-content').innerHTML = previewContent;
    document.getElementById('preview-modal').classList.add('active');
}

// Generate preview HTML
function generatePreviewHTML(data) {
    const lang = data.language;
    let html = `
        <div class="preview-section">
            <h3>PATIENT VISIT DOCUMENTATION - SOAP FORMAT</h3>
            <p><strong>Patient Name:</strong> ${data.patientInfo.name}</p>
            <p><strong>DOB:</strong> ${formatDate(data.patientInfo.dob)}</p>
            <p><strong>Date of Visit:</strong> ${formatDate(data.patientInfo.visitDate)}</p>
            <p><strong>MRN:</strong> ${data.patientInfo.mrn}</p>
        </div>

        <div class="preview-section">
            <h3>S - SUBJECTIVE</h3>
            <h4>Chief Complaint:</h4>
            <p>${data.subjective.chiefComplaint || 'Not documented'}</p>

            <h4>History of Present Illness:</h4>
            <p>${formatText(data.subjective.hpi)}</p>

            <h4>Review of Systems:</h4>
            <p>${formatText(data.subjective.ros)}</p>

            <h4>Past Medical History:</h4>
            <p>${formatText(data.subjective.pmh)}</p>

            <h4>Medications:</h4>
            <p>${formatText(data.subjective.medications)}</p>

            <h4>Allergies:</h4>
            <p>${formatText(data.subjective.allergies)}</p>

            <h4>Social History:</h4>
            <p>${formatText(data.subjective.socialHistory)}</p>

            <h4>Family History:</h4>
            <p>${formatText(data.subjective.familyHistory)}</p>
        </div>

        <div class="preview-section">
            <h3>O - OBJECTIVE</h3>
            <h4>Vital Signs:</h4>
            <p><strong>BP:</strong> ${data.objective.vitals.bp || 'N/A'} mmHg</p>
            <p><strong>HR:</strong> ${data.objective.vitals.hr || 'N/A'} bpm</p>
            <p><strong>RR:</strong> ${data.objective.vitals.rr || 'N/A'} /min</p>
            <p><strong>Temp:</strong> ${data.objective.vitals.temp || 'N/A'} °F</p>
            <p><strong>SpO2:</strong> ${data.objective.vitals.spo2 || 'N/A'}%</p>
            <p><strong>Weight:</strong> ${data.objective.vitals.weight || 'N/A'} lbs</p>

            <h4>Physical Examination:</h4>
            <p>${formatText(data.objective.physicalExam)}</p>
        </div>

        <div class="preview-section">
            <h3>A - ASSESSMENT</h3>
            <h4>Primary Diagnosis:</h4>
            <p>${formatText(data.assessment.primaryDiagnosis)}</p>

            <h4>Differential Diagnoses:</h4>
            <p>${formatText(data.assessment.differential)}</p>

            <h4>Assessment Notes:</h4>
            <p>${formatText(data.assessment.assessmentNotes)}</p>
        </div>

        <div class="preview-section">
            <h3>P - PLAN</h3>
            <h4>Diagnostics/Labs:</h4>
            <p>${formatText(data.plan.diagnostics)}</p>

            <h4>Treatment Plan:</h4>
            <p>${formatText(data.plan.treatment)}</p>

            <h4>Patient Education:</h4>
            <p>${formatText(data.plan.education)}</p>

            <h4>Follow-up:</h4>
            <p>${formatText(data.plan.followup)}</p>

            <h4>Prescriptions:</h4>
            <p>${formatText(data.plan.prescriptions)}</p>
        </div>

        <div class="preview-section">
            <p><strong>Provider:</strong> ${data.provider.name}</p>
            <p><strong>NPI:</strong> ${data.provider.npi}</p>
            <p><strong>Date/Time:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
        </div>
    `;

    return html;
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function formatText(text) {
    if (!text || text.trim() === '') return 'Not documented';
    return text.replace(/\n/g, '<br>');
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('active');
    }
}

function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.classList.remove('active');
    }
}

function showSuccess(elementId, message) {
    const successElement = document.getElementById(elementId);
    if (successElement) {
        successElement.textContent = message;
        successElement.classList.add('active');
    }
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function showDashboard() {
    showScreen('dashboard-screen');
    document.getElementById('user-name').textContent = currentUser.name;
    document.getElementById('token-display').style.display = 'none';
}

function showChartingScreen() {
    showScreen('charting-screen');
    document.getElementById('chart-user-name').textContent = currentUser.name;
    document.getElementById('token-validation').style.display = 'block';
    document.getElementById('soap-form-container').style.display = 'none';
    resetChartForm();
}

function resetChartForm() {
    document.getElementById('token-form').reset();
    document.getElementById('soap-form').reset();
    currentToken = null;
    hideError('token-error');
    hideError('save-error');
    document.querySelector('#save-success')?.classList.remove('active');
}

function closeModal() {
    document.getElementById('preview-modal').classList.remove('active');
}

// Close modal when clicking outside
document.getElementById('preview-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'preview-modal') {
        closeModal();
    }
});

// Session timeout warning
let sessionWarningTimeout;
let sessionExpireTimeout;

function resetSessionTimers() {
    clearTimeout(sessionWarningTimeout);
    clearTimeout(sessionExpireTimeout);

    // Warn 5 minutes before expiration
    sessionWarningTimeout = setTimeout(() => {
        if (confirm('Your session will expire in 5 minutes. Click OK to stay logged in.')) {
            // Refresh session by making an API call
            checkSession();
        }
    }, 25 * 60 * 1000); // 25 minutes

    // Auto-logout after 30 minutes
    sessionExpireTimeout = setTimeout(() => {
        alert('Your session has expired. Please log in again.');
        handleLogout();
    }, 30 * 60 * 1000); // 30 minutes
}

// Reset timers on user activity
document.addEventListener('click', resetSessionTimers);
document.addEventListener('keypress', resetSessionTimers);
