import { getCurrentUser } from './state.js';
import { renderLogin } from './auth.js';

export function initApp() {
    const user = getCurrentUser();
    
    if (!user) {
        renderLogin();
    } else {
        if (user.role === 'Admin') {
            import('./admin.js').then(module => module.renderAdminView(user, 'dashboard'));
        } else {
            import('./employee.js').then(module => module.renderEmployeeView(user, 'dashboard'));
        }
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});
