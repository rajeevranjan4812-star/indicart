/**
 * Shared input validation utilities for authentication and checkout forms.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  return EMAIL_REGEX.test(email.trim());
};

export const validateLoginInput = ({ email, password }) => {
  const errors = {};
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const rawPassword = typeof password === 'string' ? password : '';

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword || !rawPassword.trim()) {
    errors.password = 'Password is required.';
  }

  const firstError = errors.email || errors.password || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstError,
  };
};

export const validateRegistrationInput = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  const trimmedName = typeof name === 'string' ? name.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim() : '';
  const rawPassword = typeof password === 'string' ? password : '';
  const rawConfirm = typeof confirmPassword === 'string' ? confirmPassword : '';

  if (!trimmedName) {
    errors.name = 'Full name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword || !rawPassword.trim()) {
    errors.password = 'Password is required.';
  } else if (rawPassword.length < 6) {
    errors.password = 'Password must be at least 6 characters long.';
  }

  if (confirmPassword !== undefined) {
    if (!rawConfirm) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (rawPassword !== rawConfirm) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  const firstError =
    errors.name || errors.email || errors.password || errors.confirmPassword || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstError,
  };
};

export const isValidIndianPhone = (phone) => {
  if (typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s()-]/g, '').replace(/^\+?91/, '').replace(/^0/, '');
  return /^[6-9][0-9]{9}$/.test(cleaned);
};

export const isValidIndianPinCode = (pin) => {
  if (typeof pin !== 'string') return false;
  return /^[1-9][0-9]{5}$/.test(pin.trim());
};

export const validateUpiId = (upiId) => {
  if (typeof upiId !== 'string') return false;
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(upiId.trim());
};

export const luhnCheck = (digits) => {
  if (typeof digits !== 'string' || !/^[0-9]{13,19}$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const formatCardLast4 = (cardNumber) => {
  const digits = typeof cardNumber === 'string' ? cardNumber.replace(/\D/g, '') : '';
  if (digits.length < 4) return '••••';
  return digits.slice(-4);
};

export const validateCardDetails = ({ cardNumber, cardExpiry, cardCvv }, now = new Date()) => {
  const errors = {};
  const digits = typeof cardNumber === 'string' ? cardNumber.replace(/[\s-]/g, '') : '';
  const expiryRaw = typeof cardExpiry === 'string' ? cardExpiry.replace(/\s+/g, '') : '';
  const cvvRaw = typeof cardCvv === 'string' ? cardCvv.trim() : '';

  if (!digits) {
    errors.cardNumber = 'Card number is required.';
  } else if (!luhnCheck(digits)) {
    errors.cardNumber = 'Enter a valid 13 to 19 digit card number.';
  }

  const expiryMatch = /^(0[1-9]|1[0-2])\/([0-9]{2})$/.exec(expiryRaw);
  if (!expiryRaw) {
    errors.cardExpiry = 'Expiry date (MM/YY) is required.';
  } else if (!expiryMatch) {
    errors.cardExpiry = 'Use MM/YY format (e.g. 08/29).';
  } else {
    const expMonth = parseInt(expiryMatch[1], 10);
    const expYear = 2000 + parseInt(expiryMatch[2], 10);
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      errors.cardExpiry = 'Card expiry date cannot be in the past.';
    }
  }

  if (!cvvRaw) {
    errors.cardCvv = 'CVV is required.';
  } else if (!/^[0-9]{3,4}$/.test(cvvRaw)) {
    errors.cardCvv = 'CVV must be 3 or 4 digits.';
  }

  const firstError = errors.cardNumber || errors.cardExpiry || errors.cardCvv || '';
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    message: firstError,
  };
};

export const validatePaymentSelection = (paymentMethod, paymentDetails = {}, now = new Date()) => {
  if (paymentMethod === 'cod') {
    return { valid: true, errors: {}, message: '' };
  }

  if (paymentMethod === 'upi') {
    const upiId = typeof paymentDetails.upiId === 'string' ? paymentDetails.upiId.trim() : '';
    if (!upiId) {
      return {
        valid: false,
        errors: { upiId: 'UPI ID is required.' },
        message: 'Please enter your UPI ID (e.g. name@upi).',
      };
    }
    if (!validateUpiId(upiId)) {
      return {
        valid: false,
        errors: { upiId: 'Enter a valid UPI ID such as username@okaxis or name@upi.' },
        message: 'Please enter a valid UPI ID (e.g. username@upi).',
      };
    }
    return { valid: true, errors: {}, message: '' };
  }

  if (paymentMethod === 'card') {
    return validateCardDetails(paymentDetails, now);
  }

  return {
    valid: false,
    errors: { method: 'Unsupported payment method.' },
    message: 'Please select a valid payment method.',
  };
};

