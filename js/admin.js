import { renderLayout } from './components.js';
import { getAllEmployees, saveEmployee, deleteEmployee, getAllLeaves, updateLeaveStatus, getAllAttendance, markAttendance, getDb } from './state.js';
import { showToast, formatDate, formatCurrency } from './utils.js';

export function renderAdminView(user, tab = 'dashboard') {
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
