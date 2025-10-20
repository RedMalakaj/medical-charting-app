// Admin Application State
let currentUser = null;
let currentPage = 1;
let logsPerPage = 50;
let allCharts = [];
let allUsers = [];

// Initialize admin app
document.addEventListener('DOMContentLoaded', () => {
    checkAdminSession();
    setupEventListeners();
});

// Check if user is authenticated and is admin
async function checkAdminSession() {
    try {
        const response = await fetch('/api/session');
        if (response.ok) {
            const data = await response.json();
            if (data.user.role === 'admin') {
                currentUser = data.user;
                initializeAdminDashboard();
            } else {
                // Not admin, redirect to main page
                window.location.href = '/';
            }
        } else {
            // Not authenticated, redirect to main page
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Session check error:', error);
        window.location.href = '/';
    }
}

// Initialize dashboard
function initializeAdminDashboard() {
    document.getElementById('admin-user-name').textContent = currentUser.name;
    loadDashboardStats();
    loadSection('dashboard');
}

// Event Listeners
function setupEventListeners() {
    // Logout
    document.getElementById('admin-logout-btn').addEventListener('click', handleLogout);

    // Navigation
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.currentTarget.getAttribute('data-section');
            loadSection(section);
        });
    });

    // Search inputs
    document.getElementById('charts-search')?.addEventListener('input', filterCharts);
    document.getElementById('users-search')?.addEventListener('input', filterUsers);
    document.getElementById('logs-search')?.addEventListener('input', loadAuditLogs);
    document.getElementById('action-filter')?.addEventListener('change', loadAuditLogs);

    // Refresh logs button
    document.getElementById('refresh-logs-btn')?.addEventListener('click', () => {
        currentPage = 1;
        loadAuditLogs();
    });

    // Pagination
    document.getElementById('prev-page')?.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadAuditLogs();
        }
    });

    document.getElementById('next-page')?.addEventListener('click', () => {
        currentPage++;
        loadAuditLogs();
    });

    // Modal controls
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    document.getElementById('print-chart-btn')?.addEventListener('click', () => {
        window.print();
    });

    // User creation
    document.getElementById('add-user-btn')?.addEventListener('click', openCreateUserModal);
    document.getElementById('create-user-submit')?.addEventListener('click', handleCreateUser);
}

// Load section
function loadSection(section) {
    // Update navigation
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

    // Update content
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`)?.classList.add('active');

    // Load data for section
    switch (section) {
        case 'dashboard':
            loadDashboardStats();
            break;
        case 'charts':
            loadCharts();
            break;
        case 'users':
            loadUsers();
            break;
        case 'audit-logs':
            currentPage = 1;
            loadAuditLogs();
            break;
    }
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch('/api/admin/statistics');
        if (response.ok) {
            const stats = await response.json();

            document.getElementById('stat-total-users').textContent = stats.totalUsers;
            document.getElementById('stat-total-charts').textContent = stats.totalChartsCompleted;
            document.getElementById('stat-total-tokens').textContent = stats.totalTokensGenerated;
            document.getElementById('stat-total-events').textContent = stats.totalAuditEvents;

            // Display recent activity
            const activityContainer = document.getElementById('recent-activity');
            if (stats.recentActivity.length === 0) {
                activityContainer.innerHTML = '<p class="empty-state">No recent activity</p>';
            } else {
                activityContainer.innerHTML = stats.recentActivity.map(activity => `
                    <div class="activity-item">
                        <div>
                            <span class="activity-action">${formatAction(activity.action)}</span>
                            <br>
                            <small>User: ${activity.userId}</small>
                        </div>
                        <span class="activity-time">${formatDateTime(activity.timestamp)}</span>
                    </div>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load charts
async function loadCharts() {
    try {
        const response = await fetch('/api/admin/charts');
        if (response.ok) {
            const data = await response.json();
            allCharts = data.charts;
            renderCharts(allCharts);
        }
    } catch (error) {
        console.error('Error loading charts:', error);
        document.getElementById('charts-tbody').innerHTML =
            '<tr><td colspan="6" class="error">Failed to load charts</td></tr>';
    }
}

// Render charts table
function renderCharts(charts) {
    const tbody = document.getElementById('charts-tbody');

    if (charts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No charts found</td></tr>';
        return;
    }

    tbody.innerHTML = charts.map(chart => `
        <tr>
            <td>${escapeHtml(chart.patientName)}</td>
            <td>${escapeHtml(chart.mrn || 'N/A')}</td>
            <td>${formatDate(chart.visitDate)}</td>
            <td>${formatDateTime(chart.completedAt)}</td>
            <td>${chart.completedBy}</td>
            <td>
                <button class="table-action-btn" onclick="viewChart('${chart.token}')">
                    View Details
                </button>
            </td>
        </tr>
    `).join('');
}

// Filter charts
function filterCharts() {
    const searchTerm = document.getElementById('charts-search').value.toLowerCase();

    const filtered = allCharts.filter(chart => {
        return (
            chart.patientName.toLowerCase().includes(searchTerm) ||
            (chart.mrn && chart.mrn.toLowerCase().includes(searchTerm)) ||
            chart.token.toLowerCase().includes(searchTerm)
        );
    });

    renderCharts(filtered);
}

// View chart details
async function viewChart(token) {
    try {
        const response = await fetch(`/api/admin/charts/${token}`);
        if (response.ok) {
            const chart = await response.json();
            displayChartDetails(chart);
            document.getElementById('chart-detail-modal').classList.add('active');
        } else {
            alert('Failed to load chart details');
        }
    } catch (error) {
        console.error('Error loading chart:', error);
        alert('Error loading chart details');
    }
}

// Display chart details in modal
function displayChartDetails(chart) {
    const content = document.getElementById('chart-detail-content');
    const data = chart.chartData;

    content.innerHTML = `
        <div class="chart-meta">
            <div class="chart-meta-item">
                <span class="chart-meta-label">Token</span>
                <span class="chart-meta-value">${chart.token}</span>
            </div>
            <div class="chart-meta-item">
                <span class="chart-meta-label">Created</span>
                <span class="chart-meta-value">${formatDateTime(chart.createdAt)}</span>
            </div>
            <div class="chart-meta-item">
                <span class="chart-meta-label">Completed</span>
                <span class="chart-meta-value">${formatDateTime(chart.completedAt)}</span>
            </div>
            <div class="chart-meta-item">
                <span class="chart-meta-label">Language</span>
                <span class="chart-meta-value">${data.language || 'English'}</span>
            </div>
        </div>

        ${generateChartPreviewHTML(data)}
    `;
}

// Generate chart preview HTML (reusing from main app)
function generateChartPreviewHTML(data) {
    return `
        <div class="preview-section">
            <h3>PATIENT VISIT DOCUMENTATION - SOAP FORMAT</h3>
            <p><strong>Patient Name:</strong> ${escapeHtml(data.patientInfo.name)}</p>
            <p><strong>DOB:</strong> ${formatDate(data.patientInfo.dob)}</p>
            <p><strong>Date of Visit:</strong> ${formatDate(data.patientInfo.visitDate)}</p>
            <p><strong>MRN:</strong> ${escapeHtml(data.patientInfo.mrn)}</p>
        </div>

        <div class="preview-section">
            <h3>S - SUBJECTIVE</h3>
            <h4>Chief Complaint:</h4>
            <p>${formatText(data.subjective.chiefComplaint)}</p>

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
            <p><strong>Provider:</strong> ${escapeHtml(data.provider.name)}</p>
            <p><strong>NPI:</strong> ${escapeHtml(data.provider.npi)}</p>
            <p><strong>Date/Time:</strong> ${formatDateTime(data.timestamp)}</p>
        </div>
    `;
}

// Load users
async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users');
        if (response.ok) {
            const data = await response.json();
            allUsers = data.users;
            renderUsers(allUsers);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('users-tbody').innerHTML =
            '<tr><td colspan="5" class="error">Failed to load users</td></tr>';
    }
}

// Render users table
function renderUsers(users) {
    const tbody = document.getElementById('users-tbody');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.npi)}</td>
            <td><span class="badge badge-${user.role}">${user.role}</span></td>
            <td>${formatDateTime(user.createdAt)}</td>
        </tr>
    `).join('');
}

// Filter users
function filterUsers() {
    const searchTerm = document.getElementById('users-search').value.toLowerCase();

    const filtered = allUsers.filter(user => {
        return (
            user.name.toLowerCase().includes(searchTerm) ||
            user.username.toLowerCase().includes(searchTerm)
        );
    });

    renderUsers(filtered);
}

// Load audit logs
async function loadAuditLogs() {
    try {
        const action = document.getElementById('action-filter').value;
        const userId = document.getElementById('logs-search').value;
        const offset = (currentPage - 1) * logsPerPage;

        const params = new URLSearchParams({
            limit: logsPerPage,
            offset: offset
        });

        if (action) params.append('action', action);
        if (userId) params.append('userId', userId);

        const response = await fetch(`/api/admin/audit-logs?${params}`);
        if (response.ok) {
            const data = await response.json();
            renderAuditLogs(data.logs);
            updatePagination(data.total, data.offset, data.limit);
        }
    } catch (error) {
        console.error('Error loading audit logs:', error);
        document.getElementById('logs-tbody').innerHTML =
            '<tr><td colspan="5" class="error">Failed to load audit logs</td></tr>';
    }
}

// Render audit logs
function renderAuditLogs(logs) {
    const tbody = document.getElementById('logs-tbody');

    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No audit logs found</td></tr>';
        return;
    }

    tbody.innerHTML = logs.map(log => `
        <tr>
            <td>${formatDateTime(log.timestamp)}</td>
            <td>${escapeHtml(log.userId)}</td>
            <td><span class="badge ${getActionBadgeClass(log.action)}">${formatAction(log.action)}</span></td>
            <td>${escapeHtml(log.ipAddress)}</td>
            <td><pre style="margin:0;font-size:0.75rem;">${JSON.stringify(log.details, null, 2)}</pre></td>
        </tr>
    `).join('');
}

// Update pagination controls
function updatePagination(total, offset, limit) {
    const totalPages = Math.ceil(total / limit);
    document.getElementById('page-info').textContent = `Page ${currentPage} of ${totalPages}`;

    document.getElementById('prev-page').disabled = currentPage === 1;
    document.getElementById('next-page').disabled = currentPage >= totalPages;
}

// Get action badge class
function getActionBadgeClass(action) {
    if (action.includes('SUCCESS')) return 'badge-success';
    if (action.includes('FAILED')) return 'badge-danger';
    if (action.includes('ADMIN')) return 'badge-warning';
    return 'badge-primary';
}

// Format action text
function formatAction(action) {
    return action.replace(/_/g, ' ');
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function formatDateTime(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatText(text) {
    if (!text || text.trim() === '') return 'Not documented';
    return escapeHtml(text).replace(/\n/g, '<br>');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function closeModal() {
    document.getElementById('chart-detail-modal').classList.remove('active');
    document.getElementById('create-user-modal').classList.remove('active');
}

// Open create user modal
function openCreateUserModal() {
    document.getElementById('create-user-form').reset();
    document.getElementById('create-user-error').classList.remove('active');
    document.getElementById('create-user-success').classList.remove('active');
    document.getElementById('create-user-modal').classList.add('active');
}

// Handle user creation
async function handleCreateUser(e) {
    e.preventDefault();

    // Clear previous messages
    const errorEl = document.getElementById('create-user-error');
    const successEl = document.getElementById('create-user-success');
    errorEl.classList.remove('active');
    successEl.classList.remove('active');

    // Get form values
    const name = document.getElementById('new-user-name').value.trim();
    const email = document.getElementById('new-user-email').value.trim();
    const npi = document.getElementById('new-user-npi').value.trim();
    const role = document.getElementById('new-user-role').value;
    const password = document.getElementById('new-user-password').value;
    const passwordConfirm = document.getElementById('new-user-password-confirm').value;

    // Validation
    if (!name || !email || !npi || !role || !password) {
        errorEl.textContent = 'All fields are required';
        errorEl.classList.add('active');
        return;
    }

    if (password !== passwordConfirm) {
        errorEl.textContent = 'Passwords do not match';
        errorEl.classList.add('active');
        return;
    }

    if (password.length < 12) {
        errorEl.textContent = 'Password must be at least 12 characters';
        errorEl.classList.add('active');
        return;
    }

    // Password complexity check
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
        errorEl.textContent = 'Password must contain uppercase, lowercase, number, and special character';
        errorEl.classList.add('active');
        return;
    }

    // NPI validation (must be 10 digits)
    if (!/^\d{10}$/.test(npi)) {
        errorEl.textContent = 'NPI must be exactly 10 digits';
        errorEl.classList.add('active');
        return;
    }

    // Disable submit button
    const submitBtn = document.getElementById('create-user-submit');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating...';

    try {
        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: email,
                password,
                name,
                npi,
                role
            })
        });

        const data = await response.json();

        if (response.ok) {
            successEl.textContent = `User created successfully! Credentials: ${email} / ${password}`;
            successEl.classList.add('active');

            // Reset form
            document.getElementById('create-user-form').reset();

            // Reload users list
            loadUsers();

            // Close modal after 3 seconds
            setTimeout(() => {
                closeModal();
            }, 3000);
        } else {
            errorEl.textContent = data.error || 'Failed to create user';
            errorEl.classList.add('active');
        }
    } catch (error) {
        console.error('User creation error:', error);
        errorEl.textContent = 'Network error. Please try again.';
        errorEl.classList.add('active');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create User';
    }
}

// Logout
async function handleLogout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/';
    }
}

// Close modal when clicking outside
document.getElementById('chart-detail-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'chart-detail-modal') {
        closeModal();
    }
});

document.getElementById('create-user-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'create-user-modal') {
        closeModal();
    }
});
