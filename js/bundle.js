// --- UTILS ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-enter glass px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-sm font-medium
        ${type === 'success' ? 'border-green-500/50 text-green-900 bg-green-50/90' : 
          type === 'error' ? 'border-red-500/50 text-red-900 bg-red-50/90' : 
          'border-blue-500/50 text-blue-900 bg-blue-50/90'}`;
    
    let iconHtml = '';
    if (type === 'success') {
        iconHtml = `<i data-lucide="check-circle" class="w-5 h-5 text-green-600"></i>`;
    } else if (type === 'error') {
        iconHtml = `<i data-lucide="alert-circle" class="w-5 h-5 text-red-600"></i>`;
    } else {
        iconHtml = `<i data-lucide="info" class="w-5 h-5 text-blue-600"></i>`;
    }

    toast.innerHTML = `${iconHtml} <span>${message}</span>`;
    
    container.appendChild(toast);
    
    if (window.lucide) {
        window.lucide.createIcons({ root: toast });
    }

    setTimeout(() => {
        toast.classList.remove('toast-enter');
        toast.classList.add('toast-leave');
        setTimeout(() => {
            if (toast.parentNode === container) {
                container.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getMonthDates(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const dates = [];
    for (let i = 0; i < startingDayOfWeek; i++) dates.push(null);
    for (let i = 1; i <= daysInMonth; i++) dates.push(new Date(year, month, i));
    
    return dates;
}

function calculateWorkingDays(year, month) {
    const dates = getMonthDates(year, month);
    let workingDays = 0;
    dates.forEach(date => {
        if (date) {
            const day = date.getDay();
            if (day !== 0 && day !== 6) workingDays++;
        }
    });
    return workingDays;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

// --- STATE ---
const DB_KEY = 'employeebook_db';

const initialData = {
    users: [
        {
            id: 'admin-1',
            employeeId: 'ADM001',
            name: 'System Admin',
            email: 'admin@employeebook.com',
            password: 'admin',
            role: 'Admin',
            profilePic: null,
            salaryStructure: null
        },
        {
            id: 'emp-1',
            employeeId: 'EMP001',
            name: 'John Doe',
            email: 'john@employeebook.com',
            password: 'password',
            role: 'Employee',
            profilePic: null,
            salaryStructure: {
                base: 5000,
                allowances: 1000,
                deductions: 200
            }
        }
    ],
    attendance: [],
    leaves: []
};

function getDb() {
    const data = localStorage.getItem(DB_KEY);
    if (!data) {
        localStorage.setItem(DB_KEY, JSON.stringify(initialData));
        return initialData;
    }
    return JSON.parse(data);
}

function saveDb(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function loginUser(identifier, password) {
    const db = getDb();
    const user = db.users.find(u => 
        (u.email === identifier || u.employeeId === identifier) && u.password === password
    );
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
    return null;
}

function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

function logoutUser() {
    localStorage.removeItem('currentUser');
}

function getAllEmployees() {
    const db = getDb();
    return db.users.filter(u => u.role === 'Employee');
}

function saveEmployee(employee) {
    const db = getDb();
    if (employee.id) {
        const index = db.users.findIndex(u => u.id === employee.id);
        if (index > -1) {
            db.users[index] = { ...db.users[index], ...employee };
        }
    } else {
        employee.id = 'emp-' + Date.now();
        employee.role = 'Employee';
        employee.password = employee.password || 'password';
        db.users.push(employee);
    }
    saveDb(db);
    
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === employee.id) {
        localStorage.setItem('currentUser', JSON.stringify(db.users.find(u => u.id === employee.id)));
    }
}

function deleteEmployee(id) {
    const db = getDb();
    db.users = db.users.filter(u => u.id !== id);
    saveDb(db);
}

function updateProfilePic(userId, base64) {
    const db = getDb();
    const index = db.users.findIndex(u => u.id === userId);
    if (index > -1) {
        db.users[index].profilePic = base64;
        saveDb(db);
        
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            localStorage.setItem('currentUser', JSON.stringify(db.users[index]));
        }
    }
}

function getAttendance(userId, year, month) {
    const db = getDb();
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return db.attendance.filter(a => a.userId === userId && a.date.startsWith(prefix));
}

function getAllAttendance(date) {
    const db = getDb();
    return db.attendance.filter(a => a.date === date);
}

function markAttendance(userId, date, status, punchIn = null, punchOut = null) {
    const db = getDb();
    const existingIndex = db.attendance.findIndex(a => a.userId === userId && a.date === date);
    
    const entry = { userId, date, status, punchIn, punchOut };
    if (existingIndex > -1) {
        db.attendance[existingIndex] = { ...db.attendance[existingIndex], ...entry };
    } else {
        db.attendance.push(entry);
    }
    saveDb(db);
}

function getLeaves(userId) {
    const db = getDb();
    return db.leaves.filter(l => l.userId === userId);
}

function getAllLeaves() {
    const db = getDb();
    return db.leaves;
}

function applyLeave(userId, type, startDate, endDate, reason) {
    const db = getDb();
    db.leaves.push({
        id: 'lv-' + Date.now(),
        userId,
        type,
        startDate,
        endDate,
        reason,
        status: 'Pending'
    });
    saveDb(db);
}

function updateLeaveStatus(leaveId, status) {
    const db = getDb();
    const index = db.leaves.findIndex(l => l.id === leaveId);
    if (index > -1) {
        db.leaves[index].status = status;
        saveDb(db);
    }
}

// --- COMPONENTS ---
function renderLayout(user, contentHtml, activeTab = 'dashboard') {
    const isAdmin = user.role === 'Admin';
    
    const adminMenu = `
        <a href="#" onclick="window.renderAdminView(window.currentUserObj, 'dashboard'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="layout-dashboard" class="w-5 h-5"></i> Dashboard
        </a>
        <a href="#" onclick="window.renderAdminView(window.currentUserObj, 'employees'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'employees' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="users" class="w-5 h-5"></i> Employee Management
        </a>
        <a href="#" onclick="window.renderAdminView(window.currentUserObj, 'leaves'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'leaves' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="calendar-check" class="w-5 h-5"></i> Leave Management
        </a>
        <a href="#" onclick="window.renderAdminView(window.currentUserObj, 'attendance'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'attendance' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="clipboard-list" class="w-5 h-5"></i> Attendance Override
        </a>
    `;

    const employeeMenu = `
        <a href="#" onclick="window.renderEmployeeView(window.currentUserObj, 'dashboard'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="layout-dashboard" class="w-5 h-5"></i> Dashboard
        </a>
        <a href="#" onclick="window.renderEmployeeView(window.currentUserObj, 'profile'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'profile' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="user" class="w-5 h-5"></i> Profile & Salary
        </a>
        <a href="#" onclick="window.renderEmployeeView(window.currentUserObj, 'calendar'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'calendar' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="calendar" class="w-5 h-5"></i> Attendance Calendar
        </a>
        <a href="#" onclick="window.renderEmployeeView(window.currentUserObj, 'leaves'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'leaves' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="file-plus" class="w-5 h-5"></i> Apply Leave
        </a>
        <a href="#" onclick="window.renderEmployeeView(window.currentUserObj, 'payslip'); return false;" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'payslip' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="file-text" class="w-5 h-5"></i> Pay Slips
        </a>
    `;

    const html = `
        <div class="flex h-screen overflow-hidden bg-gray-50">
            <aside class="w-[260px] bg-white border-r border-gray-200 flex flex-col shadow-sm hidden md:flex z-20">
                <div class="h-16 flex items-center px-6 border-b border-gray-200">
                    <div class="flex items-center gap-2 text-brand-600 font-bold text-xl">
                        <i data-lucide="book-open"></i> Employee Book
                    </div>
                </div>
                
                <div class="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    <div class="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 mt-4">Menu</div>
                    ${isAdmin ? adminMenu : employeeMenu}
                </div>
                
                <div class="p-4 border-t border-gray-200">
                    <div class="flex items-center gap-3 px-4 py-2">
                        <div class="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold overflow-hidden border border-brand-200">
                            ${user.profilePic ? `<img src="${user.profilePic}" class="w-full h-full object-cover"/>` : user.name.charAt(0)}
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-medium text-gray-900 truncate">${user.name}</p>
                            <p class="text-xs text-gray-500 truncate">${user.role}</p>
                        </div>
                    </div>
                    <button id="logout-btn" class="mt-2 w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <i data-lucide="log-out" class="w-4 h-4"></i> Sign out
                    </button>
                </div>
            </aside>

            <main class="flex-1 flex flex-col h-screen overflow-hidden relative">
                <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:hidden z-20 shadow-sm">
                    <div class="flex items-center gap-2 text-brand-600 font-bold text-lg">
                        <i data-lucide="book-open"></i> Employee Book
                    </div>
                    <button id="mobile-logout-btn" class="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                        <i data-lucide="log-out" class="w-5 h-5 text-red-600"></i>
                    </button>
                </header>

                <div class="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/50">
                    <div class="max-w-6xl mx-auto animate-slide-in">
                        ${contentHtml}
                    </div>
                </div>
            </main>
        </div>
    `;

    document.getElementById('app').innerHTML = html;
    if (window.lucide) window.lucide.createIcons();

    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('mobile-logout-btn')?.addEventListener('click', handleLogout);
}

function handleLogout() {
    logoutUser();
    initApp();
}

// --- AUTH ---
function renderLogin() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-gray-50">
            <div class="absolute top-0 -left-4 w-72 h-72 bg-brand-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
            <div class="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
            
            <div class="w-full max-w-md p-8 glass animate-fade-in relative z-10 rounded-2xl shadow-xl border border-white/20">
                <div class="text-center mb-8">
                    <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-100 text-brand-600 mb-4 shadow-inner">
                        <i data-lucide="book-open" class="w-8 h-8"></i>
                    </div>
                    <h2 class="text-3xl font-bold text-gray-900">Employee Book</h2>
                    <p class="text-gray-500 mt-2">Sign in to your account</p>
                </div>
                
                <form id="login-form" class="space-y-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Email or Employee ID</label>
                        <div class="mt-1 relative rounded-md shadow-sm">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i data-lucide="user" class="h-5 w-5 text-gray-400"></i>
                            </div>
                            <input type="text" id="identifier" required 
                                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 sm:text-sm bg-white/50">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700">Password</label>
                        <div class="mt-1 relative rounded-md shadow-sm">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i data-lucide="lock" class="h-5 w-5 text-gray-400"></i>
                            </div>
                            <input type="password" id="password" required 
                                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 sm:text-sm bg-white/50">
                        </div>
                    </div>
                    <div>
                        <button type="submit" class="w-full flex justify-center py-2.5 px-4 rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-all hover-lift">
                            Sign in
                        </button>
                    </div>
                </form>
                <div class="mt-6 text-center text-xs text-gray-500">
                    <!-- Secure Login -->
                </div>
            </div>
        </div>
    `;

    if (window.lucide) window.lucide.createIcons();

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const identifier = document.getElementById('identifier').value;
        const password = document.getElementById('password').value;
        
        const user = loginUser(identifier, password);
        if (user) {
            showToast('Login successful!', 'success');
            initApp();
        } else {
            showToast('Invalid credentials.', 'error');
        }
    });
}

// --- APP INIT ---
function initApp() {
    const user = getCurrentUser();
    window.currentUserObj = user;
    if (!user) {
        renderLogin();
    } else {
        if (user.role === 'Admin') {
            window.renderAdminView(user, 'dashboard');
        } else {
            window.renderEmployeeView(user, 'dashboard');
        }
    }
}

document.addEventListener('DOMContentLoaded', initApp);

// --- ATTACH VIEWS TO WINDOW FOR CLICKS ---
window.renderAdminView = renderAdminView;
window.renderEmployeeView = renderEmployeeView;
window.generatePaySlipPDF = generatePaySlipPDF;

// Keep ADMIN/EMPLOYEE views generic below
// Paste contents of admin.js and employee.js logic but without imports/exports

function renderAdminView(user, tab = 'dashboard') {
    let contentHtml = '';

    if (tab === 'dashboard') {
        const employees = getAllEmployees();
        const leaves = getAllLeaves().filter(l => l.status === 'Pending');
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = getAllAttendance(today);
        
        const presentCount = todayAttendance.filter(a => a.status === 'Present').length;
        const absentCount = employees.length - presentCount; // simplified logic

        contentHtml = `
            <div class="mb-8">
                <h1 class="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p class="text-gray-500 mt-1">System Overview</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="glass p-6 rounded-2xl shadow-sm border border-brand-100 bg-brand-50/30 flex items-center gap-4">
                    <div class="p-4 bg-brand-100 text-brand-600 rounded-xl"><i data-lucide="users" class="w-8 h-8"></i></div>
                    <div>
                        <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Employees</p>
                        <p class="text-3xl font-bold text-gray-900">${employees.length}</p>
                    </div>
                </div>
                <div class="glass p-6 rounded-2xl shadow-sm border border-green-100 bg-green-50/30 flex items-center gap-4">
                    <div class="p-4 bg-green-100 text-green-600 rounded-xl"><i data-lucide="check-circle" class="w-8 h-8"></i></div>
                    <div>
                        <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Present Today</p>
                        <p class="text-3xl font-bold text-gray-900">${presentCount}</p>
                    </div>
                </div>
                <div class="glass p-6 rounded-2xl shadow-sm border border-yellow-100 bg-yellow-50/30 flex items-center gap-4">
                    <div class="p-4 bg-yellow-100 text-yellow-600 rounded-xl"><i data-lucide="clock" class="w-8 h-8"></i></div>
                    <div>
                        <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Pending Leaves</p>
                        <p class="text-3xl font-bold text-gray-900">${leaves.length}</p>
                    </div>
                </div>
            </div>

            <div class="glass p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i data-lucide="bell" class="text-brand-500"></i> Recent Activity
                </h3>
                <p class="text-gray-500 text-sm">Dashboard widgets and recent logs will appear here.</p>
            </div>
        `;
    } else if (tab === 'employees') {
        const employees = getAllEmployees();
        
        const employeeRows = employees.map(emp => `
            <tr class="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs overflow-hidden">
                            ${emp.profilePic ? `<img src="${emp.profilePic}" class="w-full h-full object-cover"/>` : emp.name.charAt(0)}
                        </div>
                        <div>
                            <div class="text-sm font-medium text-gray-900">${emp.name}</div>
                            <div class="text-xs text-gray-500">${emp.email}</div>
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-medium">${emp.employeeId}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${emp.salaryStructure ? formatCurrency(emp.salaryStructure.base + emp.salaryStructure.allowances - emp.salaryStructure.deductions) : '<span class="text-yellow-600 bg-yellow-50 px-2 py-1 rounded text-xs">Not Set</span>'}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-brand-600 hover:text-brand-900 mr-3 edit-emp-btn" data-id="${emp.id}">Edit</button>
                    <button class="text-red-600 hover:text-red-900 del-emp-btn" data-id="${emp.id}">Delete</button>
                </td>
            </tr>
        `).join('');

        contentHtml = `
            <div class="mb-6 flex justify-between items-center">
                <h1 class="text-2xl font-bold text-gray-900">Employee Management</h1>
                <button id="add-emp-btn" class="bg-brand-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-700 transition-colors flex items-center gap-2 hover-lift">
                    <i data-lucide="plus" class="w-4 h-4"></i> Add Employee
                </button>
            </div>

            <div class="glass rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                                <th class="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Net Salary</th>
                                <th class="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            ${employees.length ? employeeRows : '<tr><td colspan="4" class="px-6 py-8 text-center text-gray-500">No employees found</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Modal Wrapper -->
            <div id="emp-modal" class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 opacity-0 transition-opacity">
                <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden transform scale-95 transition-transform" id="emp-modal-content">
                    <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <h3 class="text-lg font-bold text-gray-900" id="emp-modal-title">Add Employee</h3>
                        <button id="close-emp-modal" class="text-gray-400 hover:text-gray-600"><i data-lucide="x"></i></button>
                    </div>
                    <div class="p-6">
                        <form id="emp-form" class="space-y-4">
                            <input type="hidden" id="emp-id">
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input type="text" id="emp-name" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
                                    <input type="text" id="emp-employeeid" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3 uppercase">
                                </div>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                    <input type="email" id="emp-email" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <input type="text" id="emp-password" placeholder="Leave blank for 'password'" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                </div>
                            </div>
                            
                            <div class="mt-6 pt-4 border-t border-gray-100">
                                <h4 class="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2"><i data-lucide="wallet" class="w-4 h-4 text-brand-500"></i> Salary Structure</h4>
                                <div class="grid grid-cols-3 gap-3">
                                    <div>
                                        <label class="block text-xs font-medium text-gray-500 mb-1">Base (₹)</label>
                                        <input type="number" id="emp-base" required min="0" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                    </div>
                                    <div>
                                        <label class="block text-xs font-medium text-gray-500 mb-1">Allowances (₹)</label>
                                        <input type="number" id="emp-allowance" required min="0" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                    </div>
                                    <div>
                                        <label class="block text-xs font-medium text-gray-500 mb-1">Deductions (₹)</label>
                                        <input type="number" id="emp-deduction" required min="0" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mt-6 flex justify-end gap-3">
                                <button type="button" id="cancel-emp-btn" class="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" class="bg-brand-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-brand-700 transition-colors">Save Employee</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'leaves') {
        const leaves = getAllLeaves();
        const db = getDb(); // needed for user names
        
        const leavesList = leaves.length === 0 ? 
            `<p class="text-gray-500 text-center py-8">No leave requests found.</p>` :
            leaves.reverse().map(l => {
                const emp = db.users.find(u => u.id === l.userId);
                const empName = emp ? emp.name : 'Unknown';
                
                let actionButtons = '';
                let badgeClass = 'bg-yellow-100 text-yellow-800';
                
                if (l.status === 'Pending') {
                    actionButtons = `
                        <div class="flex gap-2 mt-3">
                            <button class="approve-btn flex-1 bg-green-50 text-green-700 font-medium py-1.5 px-3 rounded text-sm hover:bg-green-100 transition-colors" data-id="${l.id}">Approve</button>
                            <button class="reject-btn flex-1 bg-red-50 text-red-700 font-medium py-1.5 px-3 rounded text-sm hover:bg-red-100 transition-colors" data-id="${l.id}">Reject</button>
                        </div>
                    `;
                } else if (l.status === 'Approved') {
                    badgeClass = 'bg-green-100 text-green-800';
                } else {
                    badgeClass = 'bg-red-100 text-red-800';
                }
                
                return `
                <div class="border border-gray-100 rounded-xl p-5 mb-4 hover:shadow-md transition-shadow bg-white relative overflow-hidden">
                    ${l.status === 'Pending' ? '<div class="absolute top-0 left-0 w-1 h-full bg-yellow-400"></div>' : ''}
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <span class="font-bold text-gray-900">${empName}</span>
                            <span class="text-sm text-gray-500 mx-2">•</span>
                            <span class="font-semibold text-brand-600 text-sm">${l.type} Leave</span>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}">${l.status}</span>
                    </div>
                    <div class="text-xs text-gray-500 mb-2 bg-gray-50 inline-block px-2 py-1 rounded">
                        <i data-lucide="calendar" class="w-3 h-3 inline"></i> ${formatDate(l.startDate)} - ${formatDate(l.endDate)}
                    </div>
                    <p class="text-sm text-gray-700 italic border-l-2 border-gray-200 pl-3 py-1">"${l.reason}"</p>
                    ${actionButtons}
                </div>
                `;
            }).join('');

        contentHtml = `
            <div class="mb-6">
                <h1 class="text-2xl font-bold text-gray-900">Leave Management</h1>
                <p class="text-gray-500 mt-1">Review and action employee leave requests</p>
            </div>
            <div class="glass p-6 rounded-2xl shadow-sm border border-gray-100 max-w-3xl">
                ${leavesList}
            </div>
        `;
    } else if (tab === 'attendance') {
        const employees = getAllEmployees();
        const employeeOptions = employees.map(e => `<option value="${e.id}">${e.name} (${e.employeeId})</option>`).join('');

        contentHtml = `
            <div class="mb-6">
                <h1 class="text-2xl font-bold text-gray-900">Manual Attendance Override</h1>
                <p class="text-gray-500 mt-1">Correct attendance records for any employee</p>
            </div>

            <div class="glass p-8 rounded-2xl shadow-sm border border-gray-100 max-w-xl">
                <form id="override-form" class="space-y-5">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Select Employee</label>
                        <select id="ov-employee" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 py-2 px-3">
                            <option value="">-- Choose Employee --</option>
                            ${employeeOptions}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input type="date" id="ov-date" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 py-2 px-3">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select id="ov-status" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 py-2 px-3">
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Half-Day">Half-Day</option>
                        </select>
                    </div>
                    <button type="submit" class="w-full bg-brand-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-brand-700 transition-colors shadow flex justify-center items-center gap-2 hover-lift">
                        <i data-lucide="save" class="w-5 h-5"></i> Update Record
                    </button>
                </form>
            </div>
        `;
    }

    renderLayout(user, contentHtml, tab);

    // Event Listeners
    if (tab === 'employees') {
        const modal = document.getElementById('emp-modal');
        const modalContent = document.getElementById('emp-modal-content');
        
        const openModal = () => {
            modal.classList.remove('hidden');
            // small delay for transition
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modalContent.classList.remove('scale-95');
                modalContent.classList.add('scale-100');
            }, 10);
        };
        
        const closeModal = () => {
            modal.classList.add('opacity-0');
            modalContent.classList.add('scale-95');
            modalContent.classList.remove('scale-100');
            setTimeout(() => {
                modal.classList.add('hidden');
                document.getElementById('emp-form').reset();
                document.getElementById('emp-id').value = '';
                document.getElementById('emp-password').value = '';
                document.getElementById('emp-modal-title').innerText = 'Add Employee';
            }, 200);
        };

        document.getElementById('add-emp-btn')?.addEventListener('click', openModal);
        document.getElementById('close-emp-modal')?.addEventListener('click', closeModal);
        document.getElementById('cancel-emp-btn')?.addEventListener('click', closeModal);

        // Edit Employee
        document.querySelectorAll('.edit-emp-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const emp = getAllEmployees().find(u => u.id === id);
                if (emp) {
                    document.getElementById('emp-id').value = emp.id;
                    document.getElementById('emp-name').value = emp.name;
                    document.getElementById('emp-email').value = emp.email;
                    document.getElementById('emp-employeeid').value = emp.employeeId;
                    if (emp.salaryStructure) {
                        document.getElementById('emp-base').value = emp.salaryStructure.base;
                        document.getElementById('emp-allowance').value = emp.salaryStructure.allowances;
                        document.getElementById('emp-deduction').value = emp.salaryStructure.deductions;
                    }
                    document.getElementById('emp-modal-title').innerText = 'Edit Employee';
                    openModal();
                }
            });
        });

        // Delete Employee
        document.querySelectorAll('.del-emp-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (confirm('Are you sure you want to delete this employee?')) {
                    const id = e.target.getAttribute('data-id');
                    deleteEmployee(id);
                    showToast('Employee deleted successfully', 'success');
                    renderAdminView(user, 'employees');
                }
            });
        });

        // Save Employee
        document.getElementById('emp-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const employee = {
                id: document.getElementById('emp-id').value || null,
                name: document.getElementById('emp-name').value,
                email: document.getElementById('emp-email').value,
                employeeId: document.getElementById('emp-employeeid').value.toUpperCase(),
                salaryStructure: {
                    base: Number(document.getElementById('emp-base').value),
                    allowances: Number(document.getElementById('emp-allowance').value),
                    deductions: Number(document.getElementById('emp-deduction').value)
                }
            };
            const pwd = document.getElementById('emp-password').value;
            if (pwd) {
                employee.password = pwd;
            }
            saveEmployee(employee);
            showToast('Employee saved successfully', 'success');
            closeModal();
            renderAdminView(user, 'employees');
        });
    }

    if (tab === 'leaves') {
        document.querySelectorAll('.approve-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                updateLeaveStatus(id, 'Approved');
                showToast('Leave Approved', 'success');
                renderAdminView(user, 'leaves');
            });
        });
        document.querySelectorAll('.reject-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                updateLeaveStatus(id, 'Rejected');
                showToast('Leave Rejected', 'error');
                renderAdminView(user, 'leaves');
            });
        });
    }

    if (tab === 'attendance') {
        document.getElementById('override-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const empId = document.getElementById('ov-employee').value;
            const date = document.getElementById('ov-date').value;
            const status = document.getElementById('ov-status').value;

            markAttendance(empId, date, status, null, null);
            showToast(`Attendance updated to ${status} for ${date}`, 'success');
            document.getElementById('override-form').reset();
        });
    }
}

function renderEmployeeView(user, tab = 'dashboard') {
    let contentHtml = '';

    if (tab === 'dashboard') {
        const today = new Date().toISOString().split('T')[0];
        const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        
        const todayAttendance = getAttendance(user.id, new Date().getFullYear(), new Date().getMonth())
            .find(a => a.date === today);

        const isPunchedIn = todayAttendance && todayAttendance.punchIn && !todayAttendance.punchOut;
        const isPunchedOut = todayAttendance && todayAttendance.punchOut;
        
        // Count monthly stats
        const monthAttendance = getAttendance(user.id, new Date().getFullYear(), new Date().getMonth());
        const presentCount = monthAttendance.filter(a => a.status === 'Present').length;
        const absentCount = monthAttendance.filter(a => a.status === 'Absent').length;

        contentHtml = `
            <div class="mb-8">
                <h1 class="text-2xl font-bold text-gray-900">Welcome back, ${user.name.split(' ')[0]}!</h1>
                <p class="text-gray-500 mt-1">${dateStr}</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <!-- Punch Widget -->
                <div class="glass md:col-span-2 p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-center items-center text-center relative overflow-hidden">
                    <div class="absolute top-0 right-0 p-4 opacity-10"><i data-lucide="clock" class="w-32 h-32"></i></div>
                    <h3 class="text-lg font-medium text-gray-700 mb-2 z-10">Today's Attendance</h3>
                    <div class="text-4xl font-bold text-gray-900 mb-6 z-10" id="current-time">--:--:--</div>
                    
                    ${isPunchedOut ? `
                        <div class="px-6 py-3 bg-gray-100 text-gray-600 rounded-full font-medium flex items-center gap-2 z-10">
                            <i data-lucide="check-circle" class="w-5 h-5 text-green-500"></i>
                            Shift Completed
                        </div>
                    ` : `
                        <button id="punch-btn" class="z-10 relative inline-flex items-center gap-3 px-8 py-4 ${isPunchedIn ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-600 hover:bg-brand-700'} text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all hover-lift">
                            <i data-lucide="${isPunchedIn ? 'log-out' : 'log-in'}" class="w-6 h-6"></i>
                            ${isPunchedIn ? 'Punch Out' : 'Punch In'}
                        </button>
                    `}
                    ${todayAttendance ? `<p class="mt-4 text-sm text-gray-500 z-10">Status: <span class="font-medium text-brand-600">${todayAttendance.status}</span></p>` : ''}
                </div>

                <!-- Monthly Summary -->
                <div class="glass p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
                    <div>
                        <h3 class="text-sm font-medium text-gray-500 mb-4 uppercase tracking-wider">This Month</h3>
                        <div class="space-y-4">
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-2 text-green-600">
                                    <i data-lucide="check-circle-2" class="w-5 h-5"></i>
                                    <span class="font-medium">Present</span>
                                </div>
                                <span class="text-xl font-bold text-gray-900">${presentCount}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <div class="flex items-center gap-2 text-red-500">
                                    <i data-lucide="x-circle" class="w-5 h-5"></i>
                                    <span class="font-medium">Absent</span>
                                </div>
                                <span class="text-xl font-bold text-gray-900">${absentCount}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'profile') {
        const sal = user.salaryStructure || { base: 0, allowances: 0, deductions: 0 };
        const total = sal.base + sal.allowances - sal.deductions;

        contentHtml = `
            <div class="mb-8">
                <h1 class="text-2xl font-bold text-gray-900">Profile & Salary Details</h1>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <!-- Profile Card -->
                <div class="glass p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
                    <div class="relative group cursor-pointer mb-4">
                        <div class="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-100">
                            ${user.profilePic ? `<img src="${user.profilePic}" class="w-full h-full object-cover"/>` : `<div class="w-full h-full flex items-center justify-center text-4xl font-bold text-brand-500">${user.name.charAt(0)}</div>`}
                        </div>
                        <div class="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <label class="cursor-pointer text-white flex flex-col items-center">
                                <i data-lucide="camera" class="w-6 h-6 mb-1"></i>
                                <span class="text-xs">Upload</span>
                                <input type="file" id="profile-upload" class="hidden" accept="image/*">
                            </label>
                        </div>
                    </div>
                    <h2 class="text-xl font-bold text-gray-900">${user.name}</h2>
                    <p class="text-brand-600 font-medium mb-1">${user.employeeId}</p>
                    <p class="text-gray-500 text-sm">${user.email}</p>
                </div>

                <!-- Salary Structure -->
                <div class="glass md:col-span-2 p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div class="flex items-center gap-2 mb-6 text-gray-900 font-semibold text-lg">
                        <i data-lucide="wallet" class="text-brand-500"></i>
                        Salary Structure
                    </div>
                    
                    ${user.salaryStructure ? `
                        <div class="space-y-4">
                            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span class="text-gray-600">Base Salary</span>
                                <span class="font-semibold text-gray-900">${formatCurrency(sal.base)}</span>
                            </div>
                            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span class="text-gray-600">Allowances</span>
                                <span class="font-semibold text-green-600">+${formatCurrency(sal.allowances)}</span>
                            </div>
                            <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                <span class="text-gray-600">Deductions</span>
                                <span class="font-semibold text-red-600">-${formatCurrency(sal.deductions)}</span>
                            </div>
                            <div class="border-t border-gray-200 pt-4 mt-4">
                                <div class="flex justify-between items-center p-3 bg-brand-50 rounded-lg border border-brand-100">
                                    <span class="font-bold text-brand-900">Total Monthly Salary</span>
                                    <span class="font-bold text-brand-700 text-lg">${formatCurrency(total)}</span>
                                </div>
                            </div>
                            <p class="text-xs text-gray-400 mt-2 text-center"><i data-lucide="info" class="w-3 h-3 inline"></i> This structure is defined by the Administrator.</p>
                        </div>
                    ` : `
                        <div class="flex flex-col items-center justify-center py-10 text-gray-400">
                            <i data-lucide="ghost" class="w-12 h-12 mb-3 opacity-50"></i>
                            <p>Salary structure not assigned yet.</p>
                        </div>
                    `}
                </div>
            </div>
        `;
    } else if (tab === 'calendar') {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        
        const dates = getMonthDates(year, month);
        const attendance = getAttendance(user.id, year, month);
        const leaves = getLeaves(user.id).filter(l => l.status === 'Approved');
        
        const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        const daysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            .map(d => `<div class="text-center py-2 text-xs font-semibold text-gray-500 uppercase">${d}</div>`)
            .join('');

        const gridCells = dates.map(date => {
            if (!date) return `<div class="calendar-cell bg-gray-50"></div>`;
            
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            const isToday = date.toDateString() === today.toDateString();
            
            let attRecord = attendance.find(a => a.date === dateStr);
            let statusHtml = '';
            let bgClass = '';
            
            // Check for approved leaves
            const isLeave = leaves.some(l => dateStr >= l.startDate && dateStr <= l.endDate);
            
            if (isLeave) {
                bgClass = 'bg-blue-50 border-blue-200';
                statusHtml = `<span class="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded bg-blue-100 text-blue-700">On Leave</span>`;
            } else if (attRecord) {
                if (attRecord.status === 'Present') {
                    bgClass = 'bg-green-50 border-green-200';
                    statusHtml = `<span class="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded bg-green-100 text-green-700">Present</span>`;
                } else if (attRecord.status === 'Absent') {
                    bgClass = 'bg-red-50 border-red-200';
                    statusHtml = `<span class="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded bg-red-100 text-red-700">Absent</span>`;
                } else if (attRecord.status === 'Half-Day') {
                    bgClass = 'bg-yellow-50 border-yellow-200';
                    statusHtml = `<span class="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded bg-yellow-100 text-yellow-700">Half-Day</span>`;
                }
            } else if (date < today && date.getDay() !== 0 && date.getDay() !== 6) {
                 // Past weekday with no record = Absent (implicitly)
                 statusHtml = `<span class="inline-block px-2 py-0.5 mt-1 text-[10px] font-medium rounded bg-gray-100 text-gray-500">No Record</span>`;
            }

            return `
                <div class="calendar-cell relative border ${bgClass} ${isToday ? 'ring-2 ring-brand-500 ring-inset' : ''}">
                    <span class="text-sm font-semibold ${isToday ? 'text-brand-600' : 'text-gray-700'}">${date.getDate()}</span>
                    <div class="mt-1">${statusHtml}</div>
                </div>
            `;
        }).join('');

        contentHtml = `
            <div class="mb-6 flex justify-between items-center">
                <h1 class="text-2xl font-bold text-gray-900">Attendance Calendar</h1>
                <div class="text-lg font-medium text-brand-600 bg-brand-50 px-4 py-2 rounded-lg">${monthName}</div>
            </div>
            
            <div class="glass p-1 rounded-xl shadow-sm border border-gray-100">
                <div class="grid grid-cols-7 gap-1 bg-white rounded-t-lg">
                    ${daysHeader}
                </div>
                <div class="calendar-grid">
                    ${gridCells}
                </div>
            </div>
            
            <div class="mt-6 flex flex-wrap gap-4 text-sm">
                <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-green-500"></div> Present</div>
                <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-red-500"></div> Absent</div>
                <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-yellow-400"></div> Half-Day</div>
                <div class="flex items-center gap-2"><div class="w-3 h-3 rounded-full bg-blue-500"></div> Approved Leave</div>
            </div>
        `;
    } else if (tab === 'leaves') {
        const leaves = getLeaves(user.id);
        const leavesList = leaves.length === 0 ? 
            `<p class="text-gray-500 text-center py-8">No leave requests found.</p>` :
            leaves.reverse().map(l => {
                let badgeClass = 'bg-yellow-100 text-yellow-800';
                if (l.status === 'Approved') badgeClass = 'bg-green-100 text-green-800';
                if (l.status === 'Rejected') badgeClass = 'bg-red-100 text-red-800';
                
                return `
                <div class="border border-gray-100 rounded-xl p-4 mb-3 hover:shadow-md transition-shadow bg-white">
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <span class="font-semibold text-gray-900">${l.type} Leave</span>
                            <span class="text-xs text-gray-500 ml-2">${formatDate(l.startDate)} - ${formatDate(l.endDate)}</span>
                        </div>
                        <span class="px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}">${l.status}</span>
                    </div>
                    <p class="text-sm text-gray-600">${l.reason}</p>
                </div>
                `;
            }).join('');

        contentHtml = `
            <div class="mb-6">
                <h1 class="text-2xl font-bold text-gray-900">Leave Applications</h1>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Apply Form -->
                <div class="glass p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-1 h-fit">
                    <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <i data-lucide="file-edit" class="w-5 h-5 text-brand-500"></i> New Request
                    </h3>
                    <form id="leave-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                            <select id="leave-type" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                                <option value="Sick">Sick Leave</option>
                                <option value="Casual">Casual Leave</option>
                                <option value="Earned">Earned Leave</option>
                            </select>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                <input type="date" id="leave-start" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                <input type="date" id="leave-end" required class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3">
                            </div>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                            <textarea id="leave-reason" required rows="3" class="w-full border-gray-300 rounded-lg shadow-sm focus:ring-brand-500 focus:border-brand-500 sm:text-sm py-2 px-3" placeholder="Explain your reason..."></textarea>
                        </div>
                        <button type="submit" class="w-full bg-brand-600 text-white font-medium py-2 px-4 rounded-lg hover:bg-brand-700 transition-colors">Submit Request</button>
                    </form>
                </div>

                <!-- History -->
                <div class="lg:col-span-2">
                    <h3 class="font-bold text-gray-900 mb-4 px-1">Request History</h3>
                    <div class="space-y-1">
                        ${leavesList}
                    </div>
                </div>
            </div>
        `;
    } else if (tab === 'payslip') {
        contentHtml = `
            <div class="mb-6">
                <h1 class="text-2xl font-bold text-gray-900">Monthly Pay Slips</h1>
                <p class="text-gray-500 text-sm mt-1">Generate and download your salary slips</p>
            </div>

            <div class="glass p-8 rounded-2xl shadow-sm border border-gray-100 max-w-xl mx-auto text-center">
                <i data-lucide="file-text" class="w-16 h-16 text-brand-200 mx-auto mb-4"></i>
                <h3 class="text-lg font-bold text-gray-900 mb-2">Generate Current Month Pay Slip</h3>
                <p class="text-gray-500 text-sm mb-6">Payroll is calculated dynamically based on your attendance and approved leaves for the current month.</p>
                
                ${!user.salaryStructure ? 
                    `<div class="bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm inline-block"><i data-lucide="alert-triangle" class="w-4 h-4 inline mb-1 mr-1"></i> Salary structure not set. Contact Admin.</div>` :
                    `<button id="generate-pdf" class="inline-flex items-center gap-2 bg-gray-900 text-white font-medium py-3 px-6 rounded-lg hover:bg-black transition-all hover-lift shadow-lg">
                        <i data-lucide="download" class="w-5 h-5"></i> Download PDF
                    </button>`
                }
            </div>
        `;
    }

    renderLayout(user, contentHtml, tab);

    // Event Listeners for Employee Actions
    if (tab === 'dashboard') {
        const timeDisplay = document.getElementById('current-time');
        if (timeDisplay) {
            setInterval(() => {
                timeDisplay.textContent = new Date().toLocaleTimeString('en-US', { hour12: false });
            }, 1000);
        }

        const punchBtn = document.getElementById('punch-btn');
        if (punchBtn) {
            punchBtn.addEventListener('click', () => {
                const today = new Date().toISOString().split('T')[0];
                const now = new Date().toISOString();
                
                const todayAttendance = getAttendance(user.id, new Date().getFullYear(), new Date().getMonth())
                    .find(a => a.date === today);

                if (!todayAttendance || (!todayAttendance.punchIn)) {
                    // Punch In
                    markAttendance(user.id, today, 'Present', now, null);
                    showToast('Punched In successfully', 'success');
                } else if (!todayAttendance.punchOut) {
                    // Punch Out
                    markAttendance(user.id, today, todayAttendance.status, todayAttendance.punchIn, now);
                    showToast('Punched Out successfully', 'success');
                }
                
                // Re-render
                renderEmployeeView(user, 'dashboard');
            });
        }
    }

    if (tab === 'profile') {
        const upload = document.getElementById('profile-upload');
        if (upload) {
            upload.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        updateProfilePic(user.id, e.target.result);
                        showToast('Profile picture updated', 'success');
                        // Update user obj and re-render
                        const db = getDb();
                        const updatedUser = db.users.find(u => u.id === user.id);
                        renderEmployeeView(updatedUser, 'profile');
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    if (tab === 'leaves') {
        const form = document.getElementById('leave-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const type = document.getElementById('leave-type').value;
                const start = document.getElementById('leave-start').value;
                const end = document.getElementById('leave-end').value;
                const reason = document.getElementById('leave-reason').value;

                if (start > end) {
                    showToast('End date cannot be before start date', 'error');
                    return;
                }

                applyLeave(user.id, type, start, end, reason);
                showToast('Leave application submitted', 'success');
                renderEmployeeView(user, 'leaves');
            });
        }
    }

    if (tab === 'payslip') {
        const genBtn = document.getElementById('generate-pdf');
        if (genBtn) {
            genBtn.addEventListener('click', () => {
                generatePaySlipPDF(user);
            });
        }
    }
}

function generatePaySlipPDF(user) {
    if (!window.jspdf) {
        showToast('PDF library not loaded', 'error');
        return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // Payroll Calculation Logic
    // Formula: (Total Monthly Salary / Total Working Days in Month) * (Days Present + Approved Paid Leaves)
    const sal = user.salaryStructure;
    const totalMonthlySalary = sal.base + sal.allowances - sal.deductions;
    const totalWorkingDays = calculateWorkingDays(year, month);
    
    const attendance = getAttendance(user.id, year, month);
    const presentCount = attendance.filter(a => a.status === 'Present').length;
    const halfDayCount = attendance.filter(a => a.status === 'Half-Day').length;
    
    // Calculate leaves in current month
    const leaves = getLeaves(user.id).filter(l => l.status === 'Approved');
    let approvedLeaveDaysInMonth = 0;
    
    // Simplified leave calculation (assumes leaves are within the month for prototype)
    leaves.forEach(l => {
        const start = new Date(l.startDate);
        const end = new Date(l.endDate);
        if (start.getMonth() === month && start.getFullYear() === year) {
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            approvedLeaveDaysInMonth += diffDays;
        }
    });

    const payableDays = presentCount + (halfDayCount * 0.5) + approvedLeaveDaysInMonth;
    const finalSalary = totalWorkingDays > 0 ? (totalMonthlySalary / totalWorkingDays) * payableDays : 0;

    // Build PDF
    doc.setFontSize(22);
    doc.setTextColor(13, 148, 136); // Brand Color
    doc.text('EMPLOYEE BOOK', 14, 20);
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('PAY SLIP', 14, 30);
    
    doc.setFontSize(10);
    doc.text(`For the month of: ${monthName}`, 14, 38);
    
    // Employee Info
    doc.autoTable({
        startY: 45,
        theme: 'plain',
        body: [
            ['Employee Name:', user.name, 'Employee ID:', user.employeeId],
            ['Role:', user.role, 'Date Generated:', today.toLocaleDateString()]
        ],
        styles: { fontSize: 10, cellPadding: 2 }
    });

    // Attendance Summary
    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 10,
        theme: 'grid',
        head: [['Working Days', 'Days Present', 'Approved Leaves', 'Payable Days']],
        body: [[totalWorkingDays, presentCount + (halfDayCount * 0.5), approvedLeaveDaysInMonth, payableDays]],
        headStyles: { fillColor: [243, 244, 246], textColor: 0 }
    });

    // Earnings & Deductions
    doc.autoTable({
        startY: doc.lastAutoTable.finalY + 10,
        theme: 'grid',
        head: [['Earnings / Allowances', 'Amount', 'Deductions', 'Amount']],
        body: [
            ['Basic Salary', formatCurrency(sal.base), 'Standard Deductions', formatCurrency(sal.deductions)],
            ['Allowances', formatCurrency(sal.allowances), '', ''],
            [{content: 'Gross Total', styles: {fontStyle: 'bold'}}, {content: formatCurrency(sal.base + sal.allowances), styles: {fontStyle: 'bold'}}, 
             {content: 'Total Deductions', styles: {fontStyle: 'bold'}}, {content: formatCurrency(sal.deductions), styles: {fontStyle: 'bold'}}]
        ],
        headStyles: { fillColor: [13, 148, 136], textColor: 255 }
    });

    // Final Salary
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Calculated Net Salary: ${formatCurrency(finalSalary)}`, 14, doc.lastAutoTable.finalY + 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Formula: (Monthly Salary / Total Working Days) * Payable Days`, 14, doc.lastAutoTable.finalY + 20);
    doc.text(`(${formatCurrency(totalMonthlySalary)} / ${totalWorkingDays}) * ${payableDays}`, 14, doc.lastAutoTable.finalY + 25);

    doc.save(`PaySlip_${user.employeeId}_${monthName.replace(' ', '_')}.pdf`);
    showToast('Pay slip generated successfully', 'success');
}
