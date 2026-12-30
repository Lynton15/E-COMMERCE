export const validateLogin = (values) => {
  const errors = {}
  if (!String(values.email || '').trim()) errors.email = 'Email is required.'
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (!String(values.password || '').trim()) errors.password = 'Password is required.'
  return errors
}

export const validateSignup = (values) => {
  const errors = {}
  const required = ['name', 'email', 'phone', 'gender', 'age', 'password', 'confirmPassword']
  required.forEach((field) => {
    if (!String(values[field] || '').trim()) errors[field] = 'This field is required.'
  })
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.'
  }
  if (values.phone && !/^[+()\d\s-]{7,15}$/.test(values.phone)) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (values.gender && !['female', 'male', 'neutral'].includes(values.gender)) {
    errors.gender = 'Select a valid gender preference.'
  }
  if (values.age && (!Number.isInteger(Number(values.age)) || Number(values.age) <= 0)) {
    errors.age = 'Enter a valid positive age.'
  }
  if (values.password && values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }
  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}
