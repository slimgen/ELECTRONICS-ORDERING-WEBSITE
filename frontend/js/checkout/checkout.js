// Gadget Chamber - Complete Checkout & Payment Handler

document.addEventListener('DOMContentLoaded', function () {
    console.log('Checkout page loaded');

    // =========================================
    // 1. PAYMENT METHOD SWITCHING
    // =========================================
    const paymentMethods = document.querySelectorAll('input[name="payment"]');
    const cardForm = document.getElementById('cardPaymentForm');
    const transferForm = document.getElementById('transferPaymentForm');
    const mobileForm = document.getElementById('mobilePaymentForm');
    const paymentCards = document.querySelectorAll('.payment-method-card');

    // Set default payment method
    const defaultMethod = document.getElementById('payCard');
    if (defaultMethod) {
        defaultMethod.checked = true;
        if (cardForm) cardForm.classList.add('active');
        paymentCards.forEach(card => {
            if (card.dataset.method === 'card') {
                card.classList.add('active');
            }
        });
    }

    // Payment method change handler
    paymentMethods.forEach(method => {
        method.addEventListener('change', function () {
            // Hide all forms
            if (cardForm) cardForm.classList.remove('active');
            if (transferForm) transferForm.classList.remove('active');
            if (mobileForm) mobileForm.classList.remove('active');

            // Remove active class from all payment cards
            paymentCards.forEach(card => {
                card.classList.remove('active');
            });

            // Show selected form and add active class
            if (this.id === 'payCard') {
                if (cardForm) cardForm.classList.add('active');
                paymentCards.forEach(card => {
                    if (card.dataset.method === 'card') card.classList.add('active');
                });
            } else if (this.id === 'payTransfer') {
                if (transferForm) transferForm.classList.add('active');
                paymentCards.forEach(card => {
                    if (card.dataset.method === 'transfer') card.classList.add('active');
                });
            } else if (this.id === 'payMobile') {
                if (mobileForm) mobileForm.classList.add('active');
                paymentCards.forEach(card => {
                    if (card.dataset.method === 'mobile') card.classList.add('active');
                });
            }
        });
    });

    // Click on payment card
    paymentCards.forEach(card => {
        card.addEventListener('click', function () {
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        });
    });

    // =========================================
    // 2. CARD INPUT FORMATTING
    // =========================================

    // Card number formatting (add spaces every 4 digits)
    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', function (e) {
            let value = this.value.replace(/\s/g, '');
            value = value.replace(/\D/g, '');

            // Limit to 16 digits
            value = value.substring(0, 16);

            // Add space every 4 digits
            const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
            this.value = formatted;

            // Validate card type
            validateCardType(value);
        });
    }

    // Card type detection
    function validateCardType(cardNumber) {
        const cardIcons = document.querySelector('.card-icons');
        if (!cardIcons) return;

        // Reset icons
        cardIcons.querySelectorAll('i').forEach(icon => {
            icon.style.color = '#94a3b8';
        });

        // Detect card type
        if (cardNumber.startsWith('4')) {
            // Visa
            const visaIcon = cardIcons.querySelector('.fa-cc-visa');
            if (visaIcon) visaIcon.style.color = '#1a1f71';
        } else if (cardNumber.startsWith('5')) {
            // Mastercard
            const mcIcon = cardIcons.querySelector('.fa-cc-mastercard');
            if (mcIcon) mcIcon.style.color = '#eb001b';
        } else if (cardNumber.startsWith('6')) {
            // Verve (using generic card icon)
            const cardIcon = cardIcons.querySelector('.fa-credit-card');
            if (cardIcon) cardIcon.style.color = '#4361ee';
        }
    }

    // Expiry date formatting (MM/YY)
    const expiryDate = document.getElementById('expiryDate');
    if (expiryDate) {
        expiryDate.addEventListener('input', function (e) {
            let value = this.value.replace(/\D/g, '');

            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }

            this.value = value;
        });
    }

    // CVV - numbers only
    const cvv = document.getElementById('cvv');
    if (cvv) {
        cvv.addEventListener('input', function () {
            this.value = this.value.replace(/\D/g, '').substring(0, 3);
        });
    }

    // Cardholder name - capitalize
    const cardholderName = document.getElementById('cardholderName');
    if (cardholderName) {
        cardholderName.addEventListener('input', function () {
            this.value = this.value.toUpperCase();
        });
    }

    // =========================================
    // 3. ADDRESS SELECTION
    // =========================================
    const addressRadios = document.querySelectorAll('input[name="address"]');
    const addressCards = document.querySelectorAll('.address-card');

    addressRadios.forEach(radio => {
        radio.addEventListener('change', function () {
            // Remove selected class from all address cards
            addressCards.forEach(card => {
                card.classList.remove('selected');
            });

            // Add selected class to parent card
            const parentCard = this.closest('.address-card');
            if (parentCard) {
                parentCard.classList.add('selected');
            }
        });
    });

    // Address edit button
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            const addressCard = this.closest('.address-card');
            const addressLabel = addressCard.querySelector('.address-details strong').textContent;

            showNotification(`Editing ${addressLabel}`, 'info');
        });
    });

    // Add new address
    const addAddressBtn = document.querySelector('.btn-add-address');
    if (addAddressBtn) {
        addAddressBtn.addEventListener('click', function (e) {
            e.preventDefault();
            showNotification('Add new address feature coming soon!', 'info');
        });
    }

    // =========================================
    // 4. COPY ACCOUNT NUMBER
    // =========================================
    window.copyAccountNumber = function () {
        const accountNumber = '0123456789';
        navigator.clipboard.writeText(accountNumber).then(() => {
            const btn = document.querySelector('.btn-copy');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            btn.style.background = '#10b981';

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '#4361ee';
            }, 2000);

            showNotification('Account number copied to clipboard!', 'success');
        });
    };

    // =========================================
    // 5. MOBILE MONEY
    // =========================================
    const mobileNumber = document.getElementById('mobileNumber');
    if (mobileNumber) {
        mobileNumber.addEventListener('input', function () {
            let value = this.value.replace(/\D/g, '');
            value = value.substring(0, 11);
            this.value = value;
        });
    }

    // Pay with mobile money
    const payMobileBtn = document.querySelector('.btn-pay-mobile');
    if (payMobileBtn) {
        payMobileBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const provider = document.querySelector('input[name="provider"]:checked');
            const phone = document.getElementById('mobileNumber');

            if (!provider) {
                showNotification('Please select a mobile money provider', 'error');
                return;
            }

            if (!phone || !phone.value || phone.value.length < 10) {
                showNotification('Please enter a valid phone number', 'error');
                return;
            }

            showNotification('Processing mobile money payment...', 'info');
        });
    }

    // =========================================
    // 6. VERIFY TRANSFER
    // =========================================
    const verifyTransferBtn = document.querySelector('.btn-verify-transfer');
    if (verifyTransferBtn) {
        verifyTransferBtn.addEventListener('click', function (e) {
            e.preventDefault();

            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';

            setTimeout(() => {
                this.disabled = false;
                this.innerHTML = '<i class="fas fa-check-circle"></i> I\'ve Made Payment';
                showNotification('Payment verification sent! We\'ll confirm within 2 minutes.', 'success');
            }, 2000);
        });
    }

    // =========================================
    // 7. PROMO CODE
    // =========================================
    const promoBtn = document.querySelector('.promo-code button');
    const promoInput = document.querySelector('.promo-code input');

    if (promoBtn && promoInput) {
        promoBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const code = promoInput.value.trim().toUpperCase();

            if (!code) {
                showNotification('Please enter a promo code', 'error');
                return;
            }

            // Demo promo codes
            if (code === 'GADGET10') {
                // Apply 10% discount
                const subtotalElement = document.querySelector('.price-row:first-child span:last-child');
                if (subtotalElement) {
                    const subtotal = parseFloat(subtotalElement.textContent.replace(/[^0-9.-]+/g, ''));
                    const