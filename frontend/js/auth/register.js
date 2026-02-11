// Gadget Chamber - Registration Handler
document.addEventListener('DOMContentLoaded', function () {
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirmPassword');
    const strengthBar = document.getElementById('strengthBar');
    const strengthText = document.getElementById('strengthText');
    const registerBtn = document.getElementById('registerBtn');

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', function () {
            const input = this.previousElementSibling;
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.querySelector('i').classList.toggle('fa-eye');
            this.querySelector('i').classList.toggle('fa-eye-slash');
        });
    });

    // Real-time password strength
    passwordInput.addEventListener('input', function () {
        const password = this.value;
        const validation = Validator.password(password);

        if (password.length === 0) {
            strengthBar.style.width = '0';
            strengthBar.className = 'meter-bar';
            strengthText.textContent = 'Enter password';
            return;
        }

        const strength = validation.strength;
        strengthBar.style.width =
            strength.level === 'weak' ? '25%' :
                strength.level === 'fair' ? '50%' :
                    strength.level === 'good' ? '75%' : '100%';

        strengthBar.className = `meter-bar ${strength.class}`;
        strengthText.textContent = `Strength: ${strength.text}`;
    });

    // Real-time password match
    confirmInput.addEventListener('input', function () {
        const password = passwordInput.value;
        const confirm = this.value;

        if (confirm.length === 0) {
            document.getElementById('confirmError').textContent = '';
            return;
        }

        const match = Validator.match(password, confirm);
        if (!match.valid) {
            document.getElementById('confirmError').textContent = match.message;
            this.classList.add('error');
        } else {
            document.getElementById('confirmError').textContent = '';
            this.classList.remove('error');
        }
    });

    // Form submission
    registerForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        // Clear errors
        clearErrors();

        // Get form data
        const formData = new FormData(registerForm);
        const data = Object.fromEntries(formData.entries());

        // Validate
        let isValid = true;

        // Full name
        if (!data.full_name || data.full_name.trim().length < 3) {
            showError('nameError', 'Please enter your full name');
            isValid = false;
        }

        // Email
        const emailValidation = Validator.email(data.email);
        if (!emailValidation.valid) {
            showError('emailError', emailValidation.message);
            isValid = false;
        }

        // Phone
        const phoneValidation = Validator.phone(data.phone);
        if (!phoneValidation.valid) {
            showError('phoneError', phoneValidation.message);
            isValid = false;
        }

        // Password
        const passwordValidation = Validator.password(data.password);
        if (!passwordValidation.valid) {
            showError('passwordError', passwordValidation.errors.join(', '));
            isValid = false;
        }

        // Confirm password
        const matchValidation = Validator.match(data.password, data.confirm_password);
        if (!matchValidation.valid) {
            showError('confirmError', matchValidation.message);
            isValid = false;
        }

        // Terms
        if (!data.terms) {
            alert('Please agree to the Terms of Service');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading
        registerBtn.disabled = true;
        registerBtn.innerHTML = '<span>Creating account...</span> <i class="fas fa-spinner fa-spin"></i>';

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Demo registration
            Storage.setToken('demo_token_new');
            Storage.setUser({
                id: 3,
                name: data.full_name,
                email: data.email,
                phone: data.phone,
                role: 'customer'
            });

            // Show success message
            alert('Registration successful! Welcome to Gadget Chamber!');
            window.location.href = 'index.html';

        } catch (error) {
            console.error('Registration error:', error);
            showError('emailError', 'Registration failed. Please try again.');
        } finally {
            registerBtn.disabled = false;
            registerBtn.innerHTML = '<span>Create Account</span> <i class="fas fa-user-plus"></i>';
        }
    });

    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.previousElementSibling?.classList.add('error');
        }
    }

    function clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.form-group input').forEach(el => {
            el.classList.remove('error');
        });
    }
});