import { renderLayout } from './components.js';
import { getAttendance, markAttendance, updateProfilePic, applyLeave, getLeaves, getDb } from './state.js';
import { showToast, formatDate, getMonthDates, calculateWorkingDays, formatCurrency } from './utils.js';

export function renderEmployeeView(user, tab = 'dashboard') {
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
