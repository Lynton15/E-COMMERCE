import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { validateLogin, validateSignup } from './validation.js'

const h = React.createElement

export function AuthExperience({
  initialMode = 'login',
  userStore,
  notify,
  onAuthChange,
  themeController,
}) {
  const navigate = useNavigate()
  const [mode, setMode] = useState(initialMode)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const signup = mode === 'signup'

  useEffect(() => {
    document.body.dataset.authPage = 'true'
    return () => delete document.body.dataset.authPage
  }, [])

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  const submit = async (event) => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const nextErrors = signup ? validateSignup(values) : validateLogin(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    try {
      if (signup) {
        await userStore.register(values)
        notify?.('Account created.')
      } else {
        await userStore.login(values)
        notify?.('Signed in.')
      }
      onAuthChange?.(userStore.getSession())
      navigate('/profile')
    } catch (error) {
      setStatus(error.message)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setErrors({})
    setStatus('')
  }

  const field = (name, label, type = 'text', extra = {}) =>
    h('label', { key: name }, h('span', null, label),
      h('input', { name, type, ...extra }),
      errors[name] ? h('small', { className: 'form-error' }, errors[name]) : null)

  return h('section', { className: 'auth-page' },
    h('button', {
      type: 'button',
      className: 'auth-theme-toggle',
      'aria-label': 'Switch light or dark theme',
      onClick: (event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        themeController?.toggleGlobalTheme({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        })
      },
    }, h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true },
      h('circle', { cx: 12, cy: 12, r: 4 }),
      h('path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41' }))),
    h('div', { className: 'auth-card' },
      h('div', { className: 'auth-card__brand' },
        h('span', null, 'E-Commerce'),
        h('small', null, 'shop')
      ),
      h('div', { className: 'auth-card__header' },
        h('p', { className: 'page-header__eyebrow' }, 'Welcome'),
        h('h1', null, signup ? 'Create account' : 'Sign in'),
        h('p', null, signup
          ? 'Create your local demo account.'
          : 'Sign in to your saved account.')
      ),
      h('div', { className: 'auth-card__content', key: mode },
        h('form', { className: 'auth-form', onSubmit: submit, noValidate: true },
          signup ? field('name', 'Full name') : null,
          field('email', 'Email address', 'email', { autoComplete: 'email' }),
          signup ? field('phone', 'Phone number', 'tel', { autoComplete: 'tel' }) : null,
          signup ? h('label', { key: 'gender' }, h('span', null, 'Gender'),
            h('select', { name: 'gender' }, h('option', { value: '' }, 'Select'),
              h('option', { value: 'female' }, 'Female'),
              h('option', { value: 'male' }, 'Male'),
              h('option', { value: 'neutral' }, 'Prefer not to say')),
            errors.gender ? h('small', { className: 'form-error' }, errors.gender) : null) : null,
          signup ? field('age', 'Age', 'number', { min: 1 }) : null,
          field('password', 'Password', 'password', {
            autoComplete: signup ? 'new-password' : 'current-password',
          }),
          signup ? field('confirmPassword', 'Confirm password', 'password', {
            autoComplete: 'new-password',
          }) : null,
          status ? h('p', { role: 'alert', className: 'form-status' }, status) : null,
          h('button', { className: 'primary-button', type: 'submit' },
            signup ? 'Create account' : 'Sign in'),
          !signup ? h('button', {
            type: 'button',
            className: 'auth-link',
            onClick: () => setStatus('Password reset is a frontend demonstration only.'),
          }, 'Forgot password?') : null,
          h('p', { className: 'auth-switch' },
            signup ? 'Already have an account?' : 'New to E-Commerce?',
            h('button', {
              type: 'button',
              className: 'auth-link',
              onClick: () => switchMode(signup ? 'login' : 'signup'),
            }, signup ? 'Sign in' : 'Sign up'))
        )
      )
    )
  )
}
