// Utility functions

export function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-enter glass px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 text-sm font-medium
        ${type === 'success' ? 'border-green-500/50 text-green-900 bg-green-50/90' : 
          type === 'error' ? 'border-red-500/50 text-red-900 bg-red-50/90' : 
          'border-blue-500/50 text-blue-900 bg-blue-50/90'}`;
    
    // Icon based on type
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
    
    // Initialize icons in the new toast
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

export function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function getMonthDates(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 is Sunday

    const dates = [];
    
    // Previous month padding
    for (let i = 0; i < startingDayOfWeek; i++) {
        dates.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
        dates.push(new Date(year, month, i));
    }
    
    return dates;
}

export function calculateWorkingDays(year, month) {
    const dates = getMonthDates(year, month);
    let workingDays = 0;
    dates.forEach(date => {
        if (date) {
            const day = date.getDay();
            if (day !== 0 && day !== 6) { // Exclude Sunday(0) and Saturday(6)
                workingDays++;
            }
        }
    });
    return workingDays;
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}
