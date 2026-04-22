/**
 * Students Progress Portal - Core Logic
 */

// State Management
let students = JSON.parse(localStorage.getItem('spp_students')) || [
    {
        name: "Alice Johnson", regNo: "CS101", dept: "Computer Science", section: "A", batchYear: "2024", yearOfStudy: "1st",
        activities: [{type: "academic", label: "Intro to JS", position: "1", points: 10, marks: 95, date: "2026-04-01"}],
        totalPoints: 10, totalMarks: 95
    },
    {
        name: "Bob Smith", regNo: "CS102", dept: "Computer Science", section: "A", batchYear: "2024", yearOfStudy: "1st",
        activities: [{type: "participation", label: "Hackathon", position: "participation", points: 1, marks: 0, date: "2026-04-02"}],
        totalPoints: 1, totalMarks: 0
    },
    {
        name: "Charlie Brown", regNo: "ME201", dept: "Mechanical", section: "B", batchYear: "2023", yearOfStudy: "2nd",
        activities: [{type: "cocurricular", label: "Robot Race", position: "2", points: 5, marks: 0, date: "2026-04-03"}],
        totalPoints: 5, totalMarks: 0
    }
];
let currentUser = null;

// Constants
const REWARD_POINTS = {
    '1': 10,
    '2': 5,
    '3': 3,
    'participation': 1
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupEventListeners();
    renderDashboard();
});

function initApp() {
    // Check if already logged in (mock persistence)
    const savedUser = sessionStorage.getItem('spp_admin');
    if (savedUser) {
        showPage('dashboard');
    }
}

// --- Navigation & Routing ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetPage = document.getElementById(pageId + '-page') || document.getElementById(pageId);
    if (targetPage) targetPage.classList.add('active');
}

function switchView(viewId) {
    document.querySelectorAll('.view-item').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.toggle('active', li.dataset.view === viewId);
    });

    renderView(viewId);
}

// --- Animations ---
function triggerCrushAndLightningTransition() {
    const landing = document.getElementById('landing-page');
    const body = document.body;
    
    // 1. Crush the page into the bottom-right corner
    landing.classList.add('page-crushing');
    
    setTimeout(() => {
        // 2. Trigger Lightning Strike from top-right
        body.classList.add('animating-lightning');
        
        setTimeout(() => {
            // 3. Show Login Page
            showPage('login');
            
            // Clean up
            setTimeout(() => {
                body.classList.remove('animating-lightning');
                landing.classList.remove('page-crushing');
            }, 500);
        }, 600); // Wait for lightning flash
    }, 800); // Wait for crush animation
}

// --- Event Listeners ---
function setupEventListeners() {
    // Landing Page
    document.getElementById('start-btn').addEventListener('click', () => {
        triggerCrushAndLightningTransition();
    });

    // Login Form
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const loader = document.getElementById('login-loader');
        loader.classList.remove('loader-hidden');
        loader.classList.add('loader-visible');

        setTimeout(() => {
            // Mock authentication
            sessionStorage.setItem('spp_admin', 'admin');
            loader.classList.add('loader-hidden');
            loader.classList.remove('loader-visible');
            showPage('dashboard');
            renderView('registration-view');
        }, 1000); // 1 second loading delay
    });

    // Dashboard Navigation
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.addEventListener('click', () => switchView(li.dataset.view));
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('spp_admin');
        location.reload();
    });

    // Registration Actions
    document.getElementById('open-enroll-modal').addEventListener('click', () => {
        document.getElementById('enroll-modal').classList.add('active');
    });

    document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('enroll-modal').classList.remove('active');
    });

    document.getElementById('enroll-form').addEventListener('submit', handleEnrollment);

    // Filtering
    ['filter-batch', 'filter-dept', 'filter-class'].forEach(id => {
        document.getElementById(id).addEventListener('change', () => renderStudentList());
    });

    // Search
    document.getElementById('search-reg-no').addEventListener('input', (e) => {
        const regNo = e.target.value.trim();
        if (regNo) {
            const student = students.find(s => s.regNo.toLowerCase() === regNo.toLowerCase());
            if (student) renderStudentProgress(student);
        }
    });

    // Activity Modal
    document.getElementById('close-activity-modal').addEventListener('click', () => {
        document.getElementById('activity-modal').classList.remove('active');
    });

    document.getElementById('activity-form').addEventListener('submit', handleActivitySubmit);
}

// --- Core Functionality ---

function handleEnrollment(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newStudent = {
        name: formData.get('name'),
        regNo: formData.get('regNo'),
        dept: formData.get('dept'),
        section: formData.get('section'),
        batchYear: formData.get('batchYear'),
        yearOfStudy: formData.get('yearOfStudy'),
        activities: [],
        totalPoints: 0,
        totalMarks: 0
    };

    if (students.find(s => s.regNo === newStudent.regNo)) {
        alert('Student with this Registration Number already exists!');
        return;
    }

    students.push(newStudent);
    saveData();
    e.target.reset();
    document.getElementById('enroll-modal').classList.remove('active');
    renderView('registration-view');
    alert('Enrollment Confirmed!');
}

function handleActivitySubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const regNo = formData.get('studentRegNo');
    const student = students.find(s => s.regNo === regNo);

    if (student) {
        const activity = {
            type: formData.get('type'),
            label: formData.get('label'),
            position: formData.get('position'),
            points: REWARD_POINTS[formData.get('position')],
            marks: parseFloat(formData.get('marks')) || 0,
            date: new Date().toLocaleDateString()
        };

        student.activities.push(activity);
        updateStudentTotals(student);
        saveData();
        
        document.getElementById('activity-modal').classList.remove('active');
        renderView(document.querySelector('.nav-links li.active').dataset.view);
    }
}

function updateStudentTotals(student) {
    student.totalPoints = student.activities.reduce((sum, act) => sum + act.points, 0);
    student.totalMarks = student.activities.reduce((sum, act) => sum + act.marks, 0);
}

function saveData() {
    localStorage.setItem('spp_students', JSON.stringify(students));
}

// --- View Rendering ---

function renderView(viewId) {
    switch (viewId) {
        case 'registration-view':
            renderStudentList();
            populateFilters();
            break;
        case 'academics-view':
            renderAcademicTable();
            break;
        case 'dept-toppers-view':
            renderDeptToppers();
            break;
        case 'college-toppers-view':
            renderCollegeToppers();
            break;
        case 'weak-performers-view':
            renderWeakPerformers();
            break;
    }
}

function populateFilters() {
    const batches = [...new Set(students.map(s => s.batchYear))].sort();
    const depts = [...new Set(students.map(s => s.dept))].sort();
    const classes = [...new Set(students.map(s => s.section))].sort();

    updateSelect('filter-batch', batches);
    updateSelect('filter-dept', depts);
    updateSelect('filter-class', classes);
}

function updateSelect(id, items) {
    const select = document.getElementById(id);
    const val = select.value;
    select.innerHTML = `<option value="">All ${id.split('-')[1].charAt(0).toUpperCase() + id.split('-')[1].slice(1)}s</option>`;
    items.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item;
        opt.textContent = item;
        select.appendChild(opt);
    });
    select.value = val;
}

function renderStudentList() {
    const list = document.getElementById('student-list');
    const bFilter = document.getElementById('filter-batch').value;
    const dFilter = document.getElementById('filter-dept').value;
    const cFilter = document.getElementById('filter-class').value;

    let filtered = students.filter(s => {
        return (!bFilter || s.batchYear === bFilter) &&
               (!dFilter || s.dept === dFilter) &&
               (!cFilter || s.section === cFilter);
    });

    // Arranged by batch year -> department -> class -> alphabetical name
    filtered.sort((a, b) => {
        if (a.batchYear !== b.batchYear) return a.batchYear.localeCompare(b.batchYear);
        if (a.dept !== b.dept) return a.dept.localeCompare(b.dept);
        if (a.section !== b.section) return a.section.localeCompare(b.section);
        return a.name.localeCompare(b.name);
    });

    list.innerHTML = filtered.map(s => `
        <div class="student-card glass">
            <h4>${s.name}</h4>
            <p><strong>Reg:</strong> ${s.regNo}</p>
            <p><strong>Dept:</strong> ${s.dept} | <strong>Section:</strong> ${s.section}</p>
            <p><strong>Batch:</strong> ${s.batchYear} | <strong>Year:</strong> ${s.yearOfStudy}</p>
            <div style="margin-top: 1rem; border-top: 1px solid var(--glass-border); padding-top: 5px; color: var(--gold)">
                Points: ${s.totalPoints}
            </div>
        </div>
    `).join('');
}

function renderAcademicTable() {
    const tbody = document.getElementById('academic-table-body');
    tbody.innerHTML = students.map(s => `
        <tr>
            <td>${s.regNo}</td>
            <td>${s.name}</td>
            <td>${s.dept}</td>
            <td>${s.totalPoints}</td>
            <td>
                <button class="btn-action" onclick="openActivityModal('${s.regNo}')">Add Achievement</button>
            </td>
        </tr>
    `).join('');
}

function openActivityModal(regNo) {
    const modal = document.getElementById('activity-modal');
    document.querySelector('input[name="studentRegNo"]').value = regNo;
    modal.classList.add('active');
}

function renderStudentProgress(student) {
    const panel = document.getElementById('student-details-panel');
    panel.innerHTML = `
        <div class="progress-details">
            <h3 style="color: var(--gold); font-size: 1.8rem; margin-bottom: 1rem;">${student.name}</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem;">
                <div class="glass" style="padding: 1rem;">
                    <small>Total Reward Points</small>
                    <p style="font-size: 2rem; color: var(--gold);">${student.totalPoints}</p>
                </div>
                <div class="glass" style="padding: 1rem;">
                    <small>Academic Marks</small>
                    <p style="font-size: 2rem; color: var(--gold);">${student.totalMarks}</p>
                </div>
            </div>
            
            <h4>Activity Timeline</h4>
            <div style="margin-top: 1rem;">
                ${student.activities.length ? student.activities.map(a => `
                    <div class="glass" style="padding: 10px; margin-bottom: 10px; display: flex; justify-content: space-between;">
                        <span>${a.label} (${a.type})</span>
                        <span style="color: var(--gold)">+${a.points} Pts</span>
                    </div>
                `).join('') : '<p opacity="0.5">No activities recorded yet.</p>'}
            </div>
        </div>
    `;
}

function renderDeptToppers() {
    const depts = [...new Set(students.map(s => s.dept))];
    const tabs = document.getElementById('dept-tabs');
    const list = document.getElementById('dept-topper-list');

    tabs.innerHTML = depts.map((d, i) => `
        <div class="tab-btn ${i === 0 ? 'active' : ''}" onclick="showDept('${d}', this)">${d}</div>
    `).join('');

    if (depts.length) showDept(depts[0]);
}

window.showDept = (dept, btn) => {
    if (btn) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    const filtered = students.filter(s => s.dept === dept)
                    .sort((a, b) => b.totalPoints - a.totalPoints)
                    .slice(0, 10);

    const list = document.getElementById('dept-topper-list');
    list.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Points</th>
                    <th>Reg No</th>
                </tr>
            </thead>
            <tbody>
                ${filtered.map((s, i) => `
                    <tr>
                        <td style="color: var(--gold)">#${i + 1}</td>
                        <td>${s.name}</td>
                        <td>${s.totalPoints}</td>
                        <td>${s.regNo}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
};

function renderCollegeToppers() {
    const sorted = [...students].sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        return b.totalMarks - a.totalMarks;
    });

    const podium = document.getElementById('college-topper-podium');
    const first = sorted[0];
    const second = sorted[1];
    const third = sorted[2];

    podium.innerHTML = `
        ${second ? `<div class="podium-place second"><span class="podium-rank">2</span><p>${second.name}</p><small>${second.totalPoints} Pts</small></div>` : ''}
        ${first ? `<div class="podium-place first"><span class="podium-rank">1</span><p>${first.name}</p><small>${first.totalPoints} Pts</small></div>` : ''}
        ${third ? `<div class="podium-place third"><span class="podium-rank">3</span><p>${third.name}</p><small>${third.totalPoints} Pts</small></div>` : ''}
    `;

    const body = document.getElementById('college-topper-body');
    body.innerHTML = sorted.map((s, i) => `
        <tr>
            <td>#${i + 1}</td>
            <td>${s.name}</td>
            <td>${s.dept}</td>
            <td style="color: var(--gold); font-weight: bold;">${s.totalPoints}</td>
            <td>${s.totalMarks}</td>
        </tr>
    `).join('');
}

function renderWeakPerformers() {
    const list = document.getElementById('weak-performers-list');
    
    // Sort by section first, then bottom up
    const weakOnes = [...students].sort((a, b) => a.totalPoints - b.totalPoints).slice(0, 5);

    list.innerHTML = weakOnes.map(s => `
        <div class="warning-card glass">
            <h4 style="color: var(--accent)">${s.name}</h4>
            <p>Registration: ${s.regNo}</p>
            <p>Section: ${s.section}</p>
            <div style="margin-top: 1rem; font-weight: bold;">
                Score: ${s.totalPoints} Pts
            </div>
            <p style="font-size: 0.8rem; margin-top: 5px; opacity: 0.7;">Recommended: Extra coaching & activity counseling.</p>
        </div>
    `).join('') || '<p>No students found or data insufficient.</p>';
}

function renderDashboard() {
    // Shared setup for dashboard view if needed
}
