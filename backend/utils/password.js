// Password policy used everywhere a password is set.
exports.validatePassword = (pw, email = '') => {
  if (typeof pw !== 'string') return 'Password is required';
  if (pw.length < 10) return 'Password must be at least 10 characters';
  if (pw.length > 128) return 'Password is too long';
  if (!/[a-z]/.test(pw)) return 'Password needs a lowercase letter';
  if (!/[A-Z]/.test(pw)) return 'Password needs an uppercase letter';
  if (!/[0-9]/.test(pw)) return 'Password needs a number';
  if (!/[^A-Za-z0-9]/.test(pw)) return 'Password needs a special character';
  const local = String(email).split('@')[0].toLowerCase();
  if (local.length >= 4 && pw.toLowerCase().includes(local)) {
    return 'Password must not contain your email name';
  }
  return null;
};
