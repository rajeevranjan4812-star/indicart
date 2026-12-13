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
