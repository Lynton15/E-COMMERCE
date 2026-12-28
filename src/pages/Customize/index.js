import { renderPageHeader } from '../../components/common/index.js'
import { THEME_NAMES } from '../../config/themes/index.js'
import { escapeHtml } from '../../utils/index.js'

export function setupCustomizePage(
  container,
  {
    uiConfigStore,
    themeController,
    currentProfile = 'default',
    onProfileChange,
  } = {},
) {
  const config = uiConfigStore.getConfig()
  const currentTheme = themeController?.getTheme() || 'minimal'
  container.innerHTML = `
    ${renderPageHeader('Store configuration', 'Switch themes instantly and connect the storefront to your backend API.')}
    <form class="config-form">
      <label>
        <span>Experience profile</span>
        <select name="profile">
          ${['default','deal-hunter','premium','frequent-shopper','explorer','accessibility'].map(
            (profile) =>
              `<option value="${profile}"${profile === currentProfile ? ' selected' : ''}>${profile === 'default' ? 'New User' : profile.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>`,
          ).join('')}
        </select>
      </label>
      <label>
        <span>Theme</span>
        <select name="theme">
          ${THEME_NAMES.map(
            (theme) =>
              `<option value="${theme}"${theme === currentTheme ? ' selected' : ''}>${theme[0].toUpperCase()}${theme.slice(1)}</option>`,
          ).join('')}
        </select>
      </label>
      <label><span>Layout</span><select name="layout"><option value="compact"${config.layout === 'compact' ? ' selected' : ''}>Compact</option><option value="comfortable"${config.layout !== 'spacious' && config.layout !== 'compact' ? ' selected' : ''}>Comfortable</option><option value="spacious"${config.layout === 'spacious' ? ' selected' : ''}>Spacious</option></select></label>
      <fieldset>
        <legend>Accessibility</legend>
        <label><input type="checkbox" name="highContrast"${config.accessibility?.highContrast ? ' checked' : ''} /> High contrast</label>
        <label><input type="checkbox" name="largeText"${config.accessibility?.largeText ? ' checked' : ''} /> Large text</label>
        <label><input type="checkbox" name="reducedMotion"${config.accessibility?.reducedMotion ? ' checked' : ''} /> Reduced motion</label>
        <label><input type="checkbox" name="largerButtons"${config.accessibility?.largerButtons ? ' checked' : ''} /> Larger buttons</label>
      </fieldset>
      <label><span>Navigation shortcuts</span><input name="navigationShortcuts" value="${escapeHtml(config.navigationShortcuts || '')}" placeholder="Home, Shop, Categories" /></label>
      <label>
        <span>API base URL</span>
        <input name="apiBaseUrl" type="url" value="${escapeHtml(config.apiBaseUrl)}" placeholder="https://api.example.com" />
      </label>
      <p>Leave empty to use the local API-ready demo data. The frontend does not include a backend.</p>
      <button class="primary-button" type="submit">Save API configuration</button>
    </form>
  `

  const form = container.querySelector('form')

  const applyCustomization = (updates = {}) => {
    const nextConfig = uiConfigStore.updateConfig({
      layout: updates.layout || form.elements.layout.value,
      accessibility: {
        highContrast: Boolean(
          Object.hasOwn(updates, 'highContrast')
            ? updates.highContrast
            : form.elements.highContrast.checked,
        ),
        largeText: Boolean(
          Object.hasOwn(updates, 'largeText')
            ? updates.largeText
            : form.elements.largeText.checked,
        ),
        reducedMotion: Boolean(
          Object.hasOwn(updates, 'reducedMotion')
            ? updates.reducedMotion
            : form.elements.reducedMotion.checked,
        ),
        largerButtons: Boolean(
          Object.hasOwn(updates, 'largerButtons')
            ? updates.largerButtons
            : form.elements.largerButtons.checked,
        ),
      },
    })
    const accessibility = nextConfig.accessibility
    document.documentElement.dataset.layout = nextConfig.layout
    document.documentElement.dataset.accessibility =
      accessibility.highContrast ? 'high-contrast' : ''
    document.documentElement.dataset.largeText =
      accessibility.largeText ? 'large-text' : ''
    document.documentElement.dataset.largerButtons =
      accessibility.largerButtons ? 'larger-buttons' : ''
    document.documentElement.style.setProperty(
      '--motion',
      accessibility.reducedMotion ? '0s' : '0.2s',
    )
  }

  form.elements.profile.addEventListener('change', (event) => {
    onProfileChange?.(event.target.value)
    const status = document.createElement('p')
    status.className = 'form-status'
    status.textContent = 'Experience profile applied.'
    form.append(status)
    window.location.hash = 'home'
  })

  form.elements.theme.addEventListener('change', (event) => {
    themeController?.setTheme(event.target.value)
    const status = document.createElement('p')
    status.className = 'form-status'
    status.setAttribute('role', 'status')
    status.textContent = `${event.target.value} theme applied.`
    form.append(status)
  })

  form.elements.layout.addEventListener('change', (event) =>
    applyCustomization({ layout: event.target.value }),
  )
  form.elements.navigationShortcuts.addEventListener('change', (event) =>
    uiConfigStore.updateConfig({
      navigationShortcuts: event.target.value,
    }),
  )
  ;[
    'highContrast',
    'largeText',
    'reducedMotion',
    'largerButtons',
  ].forEach((name) => {
    form.elements[name].addEventListener('change', (event) =>
      applyCustomization({ [name]: event.target.checked }),
    )
  })

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    uiConfigStore.updateConfig({
      apiBaseUrl: data.apiBaseUrl,
      layout: data.layout,
      navigationShortcuts: data.navigationShortcuts,
      accessibility: {
        highContrast: Boolean(data.highContrast),
        largeText: Boolean(data.largeText),
        reducedMotion: Boolean(data.reducedMotion),
        largerButtons: Boolean(data.largerButtons),
      },
    })
    applyCustomization()
    const status = document.createElement('p')
    status.className = 'form-status'
    status.setAttribute('role', 'status')
    status.textContent = 'API configuration saved.'
    event.currentTarget.append(status)
  })
}
