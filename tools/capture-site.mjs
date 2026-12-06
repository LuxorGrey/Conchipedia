import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright-core'

const root = path.resolve(import.meta.dirname, '..')
const output = path.join(root, 'docs', 'screenshots')
const baseUrl = process.env.CONCHIPEDIA_URL ?? 'http://127.0.0.1:5173'
const executablePath =
  process.env.CHROME_PATH ??
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'

await mkdir(output, { recursive: true })
const browser = await chromium.launch({ executablePath, headless: true })
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    colorScheme: 'light'
  })
  const page = await context.newPage()
  await page.goto(baseUrl)
  await page
    .getByRole('heading', { name: 'Lo último en tu biblioteca' })
    .waitFor()
  await page.getByRole('link', { name: 'Mi biblioteca' }).click()
  await page
    .getByRole('heading', { name: 'Tu biblioteca está esperando' })
    .waitFor()
  await page.getByRole('button', { name: 'Añadir', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Añadir un título' })
  await dialog
    .getByRole('textbox', { name: 'Título', exact: true })
    .fill('Ejemplo de película')
  await dialog.getByRole('textbox', { name: 'Año' }).fill('2024')
  await dialog.getByRole('combobox', { name: 'Estado' }).selectOption('seen')
  await dialog.getByRole('combobox', { name: 'Plataforma' }).selectOption('8')
  await dialog
    .getByRole('combobox', { name: 'Tu puntuación (opcional)' })
    .selectOption('4.5')
  await dialog
    .getByRole('textbox', { name: 'Géneros, separados por comas' })
    .fill('Comedia, Familia')
  await dialog
    .getByRole('textbox', { name: 'Tu nota o descripción' })
    .fill('Una nota personal de ejemplo para recordar la película.')
  await dialog.screenshot({ path: path.join(output, 'formulario-movil.png') })
  await dialog.getByRole('button', { name: 'Guardar en mi biblioteca' }).click()
  await dialog.waitFor({ state: 'hidden' })
  const savedTitle = page.getByRole('heading', { name: 'Ejemplo de película' })
  await savedTitle.waitFor()
  await page.screenshot({
    path: path.join(output, 'biblioteca-filtros-movil.png')
  })
  await page.evaluate(() => window.scrollTo(0, 400))
  await page.screenshot({ path: path.join(output, 'biblioteca-movil.png') })
  await page.getByRole('link', { name: 'Inicio' }).click()
  await page
    .getByRole('heading', { name: 'Lo último en tu biblioteca' })
    .waitFor()
  await page.screenshot({ path: path.join(output, 'inicio-movil.png') })
  await page.getByRole('link', { name: 'Buscar', exact: true }).click()
  await page.getByRole('heading', { name: '¿Qué te apetece ver?' }).waitFor()
  await page.screenshot({ path: path.join(output, 'buscar-movil.png') })
  await page.getByRole('link', { name: 'Ajustes' }).click()
  await page
    .getByRole('button', { name: 'Descargar copia' })
    .waitFor({ state: 'visible' })
  await page.screenshot({ path: path.join(output, 'ajustes-movil.png') })
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.getByRole('link', { name: 'Inicio' }).click()
  await page.getByRole('heading', { name: 'Ejemplo de película' }).waitFor()
  await page.screenshot({ path: path.join(output, 'inicio-escritorio.png') })
  await page.setViewportSize({ width: 390, height: 960 })
  for (const [palette, theme, filename] of [
    ['sage', 'light', 'estilo-salvia-movil.png'],
    ['blue', 'light', 'estilo-azul-movil.png'],
    ['sand', 'light', 'estilo-arena-movil.png'],
    ['sage', 'dark', 'estilo-oscuro-movil.png']
  ]) {
    await page.evaluate(
      ({ palette, theme }) => {
        document.documentElement.dataset.palette = palette
        document.documentElement.dataset.theme = theme
      },
      { palette, theme }
    )
    await page.screenshot({ path: path.join(output, filename) })
  }
  await page.setViewportSize({ width: 1200, height: 800 })
  await page.screenshot({
    path: path.join(output, 'estilo-oscuro-escritorio.png')
  })
  console.log(`Capturas guardadas en ${output}`)
} finally {
  await browser.close()
}
