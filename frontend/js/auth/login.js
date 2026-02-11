// Gadget Chamber - Login Handler
document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');

    // Toggle password visibility
    const togglePassword = document.querySelector('.toggle-password');
    if (togglePassword) {
        togglePassword.addEventListener('click', function () {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }

    // Form submission
    loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Clear previous errors
        clearErrors();

        // Get values
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        // Validate
        let isValid = true;

        // Email validation
        const emailValidation = Validator.email(email);
        if (!emailValidation.valid) {
            showError('emailError', emailValidation.message);
            isValid = false;
        }

        // Password validation
        if (!password) {
            showError('passwordError', 'Password is required');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span>Logging in...</span> <i class="fas fa-spinner fa-spin"></i>';

        try {
            // Simulate API call - Replace with actual API
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Demo login logic
            if (email === 'admin@gadgetchamber.com' && password === 'admin123') {
                // Admin login
                Storage.setToken('demo_token_admin');
                Storage.setUser({
                    id: 1,
                    name: 'Admin User',
                    email: email,
                    role: 'admin'
                });
                window.location.href = 'admin/dashboard.html';
            } else if (email === 'customer@gadgetchamber.com' && password === 'customer123') {
                // Customer login
                Storage.setToken('demo_token_customer');
                Storage.setUser({
                    id: 2,
                    name: 'John Doe',
                    email: email,
                    role: 'customer'
                });
                window.location.href = 'index.html';
            } else {
                showError('emailError', 'Invalid email or password');
                showError('passwordError', 'Invalid email or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            showError('emailError', 'An error occurred. Please try again.');
        } finally {
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<span>Log In</span> <i class="fas fa-arrow-right"></i>';
        }
    });

    // Helper functions
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    function clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
        });
    }
});