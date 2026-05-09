import { loginUser } from './state.js';
import { showToast } from './utils.js';
import { initApp } from './app.js';

export function renderLogin() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center relative overflow-hidden bg-gray-50">
            <!-- Decorative background elements -->
            <div class="absolute top-0 -left-4 w-72 h-72 bg-brand-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob"></div>
            <div class="absolute top-0 -right-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-2000"></div>
            <div class="absolute -bottom-8 left-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-blob animation-delay-4000"></div>
            
            <div class="w-full max-w-md p-8 glass animate-fade-in relative z-10 rounded-2xl shadow-xl border border-white/20">
                <div class="text-center mb-8">
                    <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-100 text-brand-600 mb-4 shadow-inner">
                        <i data-lucide="book-open" class="w-8 h-8"></i>
                    </div>
                    <h2 class="text-3xl font-bold text-gray-900 tracking-tight">Employee Book</h2>
                    <p class="text-gray-500 mt-2">Sign in to your account</p>
                </div>
                
                <form id="login-form" class="space-y-6">
                    <div>
                        <label for="identifier" class="block text-sm font-medium text-gray-700">Email or Employee ID</label>
                        <div class="mt-1 relative rounded-md shadow-sm">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i data-lucide="user" class="h-5 w-5 text-gray-400"></i>
                            </div>
                            <input type="text" id="identifier" name="identifier" required 
                                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-colors bg-white/50 backdrop-blur-sm" 
                                placeholder="EMP001 or admin@employeebook.com">
                        </div>
                    </div>

                    <div>
                        <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
                        <div class="mt-1 relative rounded-md shadow-sm">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i data-lucide="lock" class="h-5 w-5 text-gray-400"></i>
                            </div>
                            <input type="password" id="password" name="password" required 
                                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-colors bg-white/50 backdrop-blur-sm" 
                                placeholder="••••••••">
                        </div>
                    </div>

                    <div>
                        <button type="submit" class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-all hover-lift">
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

    if (window.lucide) {
        window.lucide.createIcons();
    }

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const identifier = document.getElementById('identifier').value;
        const password = document.getElementById('password').value;
        
        const user = loginUser(identifier, password);
        if (user) {
            showToast('Login successful!', 'success');
            initApp(); // Re-initialize to route to correct dashboard
        } else {
            showToast('Invalid credentials. Please try again.', 'error');
        }
    });
}
