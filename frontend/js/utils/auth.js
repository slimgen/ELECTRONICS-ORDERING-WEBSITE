// Gadget Chamber - Authentication Utilities
const Auth = {
    // Check if user is authenticated
    isAuthenticated() {
        return Storage.isLoggedIn();
    },
    
    // Get current user
    currentUser() {
        return Storage.getUser();
    },
    
    // Check if user is admin
    isAdmin() {
        const user = this.currentUser();
        return user && user.role === 'admin';
    },
    
    // Get auth token
    getToken() {
        return Storage.getToken();
    },
    
    // Set auth data
    setAuth(token, user) {
        Storage.setToken(token);
        Storage.setUser(user);
    },
    
    // Login user
    async login(email, password, remember = false) {
        try {
            const response = await fetch(API.getUrl('login'), {
                method: 'POST',
                headers: API.headers,
                body: JSON.stringify({ email, password })
            });
            
            const data = await API.handleResponse(response);
            
            if (data.success) {
                // Store auth data
                this.setAuth(data.data.token, data.data.user);
                
                // Store refresh token if remember me
                if (remember && data.data.refresh_token) {
                    Storage.set('gadget_refresh_token', data.data.refresh_token);
                }
                
                return {
                    success: true,
                    data: data.data
                };
            }
            
            return {
                success: false,
                message: data.message
            };
            
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: error.message || 'Login failed. Please try again.'
            };
        }
    },
    
    // Register user
    async register(userData) {
        try {
            const response = await fetch(API.getUrl('register'), {
                method: 'POST',
                headers: API.headers,
                body: JSON.stringify(userData)
            });
            
            const data = await API.handleResponse(response);
            
            if (data.success) {
                // Store auth data
                this.setAuth(data.data.token, data.data.user);
                
                return {
                    success: true,
                    data: data.data
                };
            }
            
            return {
                success: false,
                message: data.message
            };
            
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: error.message || 'Registration failed. Please try again.'
            };
        }
    },
    
    // Logout user
    logout() {
        Storage.logout();
    },
    
    // Refresh token
    async refreshToken() {
        const refreshToken = Storage.get('gadget_refresh_token');
        
        if (!refreshToken) {
            return false;
        }
        
        try {
            const response = await fetch(API.getUrl('refresh'), {
                method: 'POST',
                headers: API.headers,
                body: JSON.stringify({ refresh_token: refreshToken })
            });
            
            const data = await API.handleResponse(response);
            
            if (data.success) {
                Storage.setToken(data.data.token);
                return true;
            }
            
            return false;
            
        } catch (error) {
            console.error('Token refresh error:', error);
            return false;
        }
    },
    
    // Get current user from API
    async fetchCurrentUser() {
        if (!this.isAuthenticated()) {
            return null;
        }
        
        try {
            const response = await fetch(API.getUrl('user'), {
                method: 'GET',
                headers: API.getAuthHeaders()
            });
            
            const data = await API.handleResponse(response);
            
            if (data.success) {
                Storage.setUser(data.data.user);
                return data.data.user;
            }
            
            return null;
            
        } catch (error) {
            console.error('Fetch user error:', error);
            return null;
        }
    },
    
    // Redirect if not authenticated
    requireAuth(redirectTo = '/gadget-chamber/frontend/login.html') {
        if (!this.isAuthenticated()) {
            window.location.href = redirectTo;
            return false;
        }
        return true;
    },
    
    // Redirect if not admin
    requireAdmin(redirectTo = '/gadget-chamber/frontend/login.html') {
        if (!this.isAuthenticated()) {
            window.location.href = redirectTo;
            return false;
        }
        
        if (!this.isAdmin()) {
            window.location.href = '/gadget-chamber/frontend/index.html';
            return false;
        }
        
        return true;
    },
    
    // Redirect if already authenticated
    redirectIfAuthenticated() {
        if (this.isAuthenticated()) {
            const user = this.currentUser();
            if (user && user.role === 'admin') {
                window.location.href = '/gadget-chamber/frontend/admin/dashboard.html';
            } else {
                window.location.href = '/gadget-chamber/frontend/index.html';
            }
            return true;
        }
        return false;
    },
    
    // Initialize auth on page load
    init() {
        // Check if on auth pages
        const isAuthPage = window.location.pathname.includes('login.html') || 
                          window.location.pathname.includes('register.html');
        
        if (isAuthPage) {
            this.redirectIfAuthenticated();
        }
        
        // Update UI based on auth state
        this.updateUI();
        
        // Setup logout handlers
        this.setupLogoutHandlers();
        
        // Fetch fresh user data if authenticated
        if (this.isAuthenticated()) {
            this.fetchCurrentUser();
        }
    },
    
    // Update UI based on authentication state
    updateUI() {
        const isLoggedIn = this.isAuthenticated();
        const user = this.currentUser();
        
        // Update user menu
        const userMenu = document.querySelector('.user-btn span');
        if (userMenu && user) {
            userMenu.textContent = user.full_name || user.name || 'Account';
        }
        
        // Show/hide auth dependent elements
        document.querySelectorAll('.auth-dependent').forEach(el => {
            el.style.display = isLoggedIn ? 'block' : 'none';
        });
        
        document.querySelectorAll('.non-auth-dependent').forEach(el => {
            el.style.display = isLoggedIn ? 'none' : 'block';
        });
        
        // Update admin menu items
        if (this.isAdmin()) {
            document.querySelectorAll('.admin-only').forEach(el => {
                el.style.display = 'block';
            });
        }
    },
    
    // Setup logout handlers
    setupLogoutHandlers() {
        document.addEventListener('click', (e) => {
            // Logout button click
            if (e.target.closest('#logoutBtn') || e.target.closest('.logout-btn')) {
                e.preventDefault();
                this.logout();
            }
            
            // Profile button click
            if (e.target.closest('#profileBtn') || e.target.closest('.profile-btn')) {
                e.preventDefault();
                if (this.isAuthenticated()) {
                    window.location.href = '/gadget-chamber/frontend/profile.html';
                } else {
                    window.location.href = '/gadget-chamber/frontend/login.html';
                }
            }
        });
    }
};

// Initialize Auth on page load
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});