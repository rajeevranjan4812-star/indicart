import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  validateLoginInput,
  validateRegistrationInput,
  isValidIndianPhone,
  isValidIndianPinCode,
  validateUpiId,
  luhnCheck,
  formatCardLast4,
  validateCardDetails,
  validatePaymentSelection,
} from './validation.js';

describe('validation utilities', () => {
  describe('email & auth validation', () => {
    it('validates email addresses accurately', () => {
      assert.equal(isValidEmail('rajeev@example.com'), true);
      assert.equal(isValidEmail('  user.name+tag@domain.co.in  '), true);
      assert.equal(isValidEmail('invalid@'), false);
      assert.equal(isValidEmail('@.'), false);
      assert.equal(isValidEmail('no spaces@example.com'), false);
    });

    it('validates login inputs and rejects blank passwords', () => {
      assert.equal(validateLoginInput({ email: 'rajeev@example.com', password: 'secret' }).valid, true);
      assert.equal(validateLoginInput({ email: 'bad-email', password: 'secret' }).valid, false);
      assert.equal(validateLoginInput({ email: 'rajeev@example.com', password: '   ' }).valid, false);
    });

    it('validates registration inputs including password match and length', () => {
      const ok = validateRegistrationInput({
        name: 'Rajeev Ranjan',
        email: 'rajeev@example.com',
        password: 'password123',
        confirmPassword: 'password123',
      });
      assert.equal(ok.valid, true);

      const shortPass = validateRegistrationInput({
        name: 'Rajeev',
        email: 'rajeev@example.com',
        password: '123',
        confirmPassword: '123',
      });
      assert.equal(shortPass.valid, false);

      const mismatch = validateRegistrationInput({
        name: 'Rajeev',
        email: 'rajeev@example.com',
        password: 'password123',
        confirmPassword: 'password456',
      });
      assert.equal(mismatch.valid, false);
    });
  });

  describe('Indian address & payment validation', () => {
    it('validates Indian mobile numbers and rejects repeated symbols', () => {
      assert.equal(isValidIndianPhone('9876543210'), true);
      assert.equal(isValidIndianPhone('+91 98765-43210'), true);
      assert.equal(isValidIndianPhone('----------'), false);
      assert.equal(isValidIndianPhone('1234567890'), false);
      assert.equal(isValidIndianPhone('98765'), false);
    });

    it('validates 6-digit Indian PIN codes', () => {
      assert.equal(isValidIndianPinCode('400001'), true);
      assert.equal(isValidIndianPinCode('012345'), false);
      assert.equal(isValidIndianPinCode('40001'), false);
    });

    it('validates UPI ID format', () => {
      assert.equal(validateUpiId('rajeev@okaxis'), true);
      assert.equal(validateUpiId('user.123@upi'), true);
      assert.equal(validateUpiId('invalid-upi'), false);
      assert.equal(validateUpiId('@upi'), false);
    });

    it('validates card details using Luhn check, expiry, and CVV', () => {
      const fixedNow = new Date(2026, 5, 1); // June 2026
      assert.equal(luhnCheck('4111111111111111'), true);
      assert.equal(luhnCheck('4111111111111112'), false);
      assert.equal(formatCardLast4('4111 1111 1111 4444'), '4444');

      const validCard = validateCardDetails(
        { cardNumber: '4111 1111 1111 1111', cardExpiry: '12/28', cardCvv: '123' },
        fixedNow
      );
      assert.equal(validCard.valid, true);

      const expiredCard = validateCardDetails(
        { cardNumber: '4111 1111 1111 1111', cardExpiry: '01/25', cardCvv: '123' },
        fixedNow
      );
      assert.equal(expiredCard.valid, false);
    });

    it('validates payment selections cleanly by method', () => {
      assert.equal(validatePaymentSelection('cod', {}).valid, true);
      assert.equal(validatePaymentSelection('upi', { upiId: 'bad' }).valid, false);
      assert.equal(validatePaymentSelection('upi', { upiId: 'shop@okicici' }).valid, true);
    });
  });
});
