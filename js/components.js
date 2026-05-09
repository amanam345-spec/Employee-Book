import { logoutUser } from './state.js';
import { initApp } from './app.js';

export function renderLayout(user, contentHtml, activeTab = 'dashboard') {
    const isAdmin = user.role === 'Admin';
    
    const adminMenu = `
        <a href="#" data-tab="dashboard" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
            Dashboard
        </a>
        <a href="#" data-tab="employees" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'employees' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="users" class="w-5 h-5"></i>
            Employee Management
        </a>
        <a href="#" data-tab="leaves" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'leaves' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="calendar-check" class="w-5 h-5"></i>
            Leave Management
        </a>
        <a href="#" data-tab="attendance" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'attendance' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="clipboard-list" class="w-5 h-5"></i>
            Attendance Override
        </a>
    `;

    const employeeMenu = `
        <a href="#" data-tab="dashboard" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
            Dashboard
        </a>
        <a href="#" data-tab="profile" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'profile' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="user" class="w-5 h-5"></i>
            Profile & Salary
        </a>
        <a href="#" data-tab="calendar" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'calendar' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="calendar" class="w-5 h-5"></i>
            Attendance Calendar
        </a>
        <a href="#" data-tab="leaves" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'leaves' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="file-plus" class="w-5 h-5"></i>
            Apply Leave
        </a>
        <a href="#" data-tab="payslip" class="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'payslip' ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}">
            <i data-lucide="file-text" class="w-5 h-5"></i>
            Pay Slips
        </a>
    `;

    const html = `
        <div class="flex h-screen overflow-hidden bg-gray-50">
            <!-- Sidebar -->
            <aside class="w-[260px] bg-white border-r border-gray-200 flex flex-col shadow-sm hidden md:flex z-20">
                <div class="h-16 flex items-center px-6 border-b border-gray-200">
                    <div class="flex items-center gap-2 text-brand-600 font-bold text-xl">
                        <i data-lucide="book-open"></i>
                        Employee Book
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
                        <i data-lucide="log-out" class="w-4 h-4"></i>
                        Sign out
                    </button>
                </div>
            </aside>

            <!-- Main Content -->
            <main class="flex-1 flex flex-col h-screen overflow-hidden relative">
                <!-- Mobile Header -->
                <header class="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:hidden z-20 shadow-sm">
                    <div class="flex items-center gap-2 text-brand-600 font-bold text-lg">
                        <i data-lucide="book-open"></i>
                        Employee Book
                    </div>
                    <!-- Simplified mobile: just a logout button for now -->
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

    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Event Listeners
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    document.getElementById('mobile-logout-btn')?.addEventListener('click', handleLogout);

    // Navigation setup based on role
    const links = document.querySelectorAll('a[data-tab]');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const tab = e.currentTarget.getAttribute('data-tab');
            if (isAdmin) {
                import('./admin.js').then(module => module.renderAdminView(user, tab));
            } else {
                import('./employee.js').then(module => module.renderEmployeeView(user, tab));
            }
        });
    });
}

function handleLogout() {
    logoutUser();
    initApp();
}
