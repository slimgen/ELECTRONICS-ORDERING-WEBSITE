// Gadget Chamber - Form Validator
const Validator = {
    // Email validation
    email(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
            valid: regex.test(email),
            message: 'Please enter a valid email address'
        };
    },

    // Password validation
    password(password) {
        const errors = [];

        if (password.length < 8) {
            errors.push('At least 8 characters');
        }
        if (!/[A-Z]/.test(password)) {
            errors.push('One uppercase letter');
        }
        if (!/[a-z]/.test(password)) {
            errors.push('One lowercase letter');
        }
        if (!/[0-9]/.test(password)) {
            errors.push('One number');
        }
        if (!/[!@#$%^&*]/.test(password)) {
            errors.push('One special character');
        }

        return {
            valid: errors.length === 0,
            strength: this.getPasswordStrength(password),
            errors: errors
        };
    },

    // Password strength meter
    getPasswordStrength(password) {
        let score = 0;

        if (password.length >= 8) score++;
        if (password.length >= 12) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[!@#$%^&*]/.test(password)) score++;

        if (score <= 2) return { level: 'weak', class: 'weak', text: 'Weak' };
        if (score <= 4) return { level: 'fair', class: 'fair', text: 'Fair' };
        if (score <= 5) return { level: 'good', class: 'good', text: 'Good' };
        return { level: 'strong', class: 'strong', text: 'Strong' };
    },

    // Phone validation
    phone(phone) {
        const regex = /^[\d\s\+\-\(\)]{10,15}$/;
        return {
            valid: regex.test(phone),
            message: 'Please enter a valid phone number'
        };
    },

    // Required field
    required(value, fieldName) {
        return {
            valid: value && value.trim().length > 0,
            message: `${fieldName} is required`
        };
    },

    // Match two fields (password confirmation)
    match(password, confirm, fieldName = 'Passwords') {
        return {
            valid: password === confirm,
            message: `${fieldName} do not match`
        };
    },

    // Card number validation
    cardNumber(number) {
        const cleaned = number.replace(/\s/g, '');
        const regex = /^\d{16}$/;
        return {
            valid: regex.test(cleaned),
            message: 'Please enter a valid 16-digit card number'
        };
    },

    // CVV validation
    cvv(cvv) {
        const regex = /^\d{3,4}$/;
        return {
            valid: regex.test(cvv),
            message: 'Please enter a valid CVV'
        };
    },

    // Expiry date validation
    expiry(expiry) {
        const regex = /^(0[1-9]|1[0-2])\/([0-9]{2})$/;
        if (!regex.test(expiry)) {
            return {
                valid: false,
                message: 'Please enter a valid expiry date (MM/YY)'
            };
        }

        const [month, year] = expiry.split('/');
        const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
        const now = new Date();

        return {
            valid: expiryDate > now,
            message: 'Card has expired'
        };
    }
};