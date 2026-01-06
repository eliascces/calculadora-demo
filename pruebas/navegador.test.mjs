import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.CALCULADORA_PLAYWRIGHT || 'playwright')
let servidor
let navegador
let url

before(async () => {
  servidor = spawn(process.execPath, [fileURLToPath(new URL('../scripts/servidor.mjs', import.meta.url))], {
    env: {...process.env, PORT:'0'}, stdio:['ignore','pipe','inherit'],
  })
  url = await new Promise((resolve, reject) => {
    const reloj = setTimeout(() => reject(new Error('El servidor local no arrancó')), 8000)
    servidor.once('error', (error) => { clearTimeout(reloj); reject(error) })
    servidor.stdout.once('data', (datos) => { clearTimeout(reloj); resolve(String(datos).trim()) })
  })
  navegador = await chromium.launch({ executablePath: process.env.CALCULADORA_CHROME })
})

after(async () => {
  await navegador?.close()
  servidor?.kill()
})

async function conPagina(opciones, probar) {
  const pagina = await navegador.newPage(opciones)
  try {
    const errores = []
    pagina.on('pageerror', error => errores.push(error.message))
    await pagina.route('**/*', ruta => ruta.request().url().startsWith(url) ? ruta.continue() : ruta.abort())
    await pagina.goto(url)
    await probar(pagina)
    assert.deepEqual(errores, [])
  } finally {
    await pagina.close()
  }
}

const tecla = (pagina, nombre) => pagina.getByRole('button', { name:nombre, exact:true })
const pantalla = (pagina) => pagina.locator('#actual').innerText()

test('opera con los botones y el teclado sin red externa', async () => {
  await conPagina({}, async pagina => {
    await pagina.keyboard.type('0,1+0.2=')
    assert.equal(await pantalla(pagina), '0.3')
    await pagina.keyboard.press('Escape')
    for (const nombre of ['2','0','0','Multiplicar','1','0','Porcentaje','Igual']) {
      await tecla(pagina, nombre).click()
    }
    assert.equal(await pantalla(pagina), '20')
    await pagina.keyboard.press('Escape')
    await pagina.keyboard.type('200+10%=')
    assert.equal(await pantalla(pagina), '220')
    await pagina.keyboard.press('Escape')
    await pagina.keyboard.type('1/0=')
    assert.equal(await pantalla(pagina), 'No se puede dividir por cero')
    await pagina.keyboard.type('5')
    assert.equal(await pantalla(pagina), '5')
    await tecla(pagina,'4').click()
    await pagina.keyboard.type('+2')
    await pagina.keyboard.press('Enter')
    assert.equal(await pantalla(pagina), '56')
  })
})

test('alterna temas sin perder el cálculo y conserva las preferencias', async () => {
  await conPagina({}, async pagina => {
    await pagina.keyboard.type('42+')
    await tecla(pagina,'Espacio').click()
    await pagina.keyboard.type('23=')
    assert.equal(await pantalla(pagina),'65')
    assert.equal(await pagina.locator('html').getAttribute('data-tema'),'espacio')
    await tecla(pagina,'Concentración').click()
    assert.equal(await tecla(pagina,'Saludar al gato astronauta').isVisible(),false)
    await pagina.reload()
    assert.equal(await pagina.locator('html').getAttribute('data-tema'),'espacio')
    assert.equal(await tecla(pagina,'Concentración').getAttribute('aria-pressed'),'true')
    await pagina.getByText('Historial',{exact:true}).click()
    await tecla(pagina,'42 + 23 = 65').click()
    assert.equal(await pantalla(pagina),'65')
    await tecla(pagina,'Vaciar historial').click()
    assert.equal(await pantalla(pagina),'65')
    await pagina.reload()
    await pagina.getByText('Historial',{exact:true}).click()
    assert.equal(await pagina.getByText('Todavía no hay operaciones.').isVisible(),true)
  })
})

for (const [tamaño, viewport] of Object.entries({
  escritorio:{width:1280,height:800},
  móvil:{width:320,height:650},
  horizontal:{width:640,height:360},
})) {
  test('teclado, foco y movimiento reducido en ' + tamaño, async () => {
    await conPagina({ viewport, reducedMotion:'reduce' }, async pagina => {
      await tecla(pagina,'Espacio').click()
      const igual = tecla(pagina, 'Igual')
      await igual.scrollIntoViewIfNeeded()
      const sinDesborde = await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
      assert.equal(sinDesborde, true)
      assert.equal(await igual.isVisible(),true)
      await pagina.keyboard.press('Tab')
      assert.notEqual(await pagina.evaluate(() => getComputedStyle(document.activeElement).outlineStyle),'none')
      await tecla(pagina,'Saludar al gato astronauta').click()
      const movimiento = await pagina.locator('.mascota-figura').evaluate(el => el.getAnimations().length)
      assert.equal(movimiento,0)
      await pagina.keyboard.type('1+2=')
      assert.equal(await pagina.locator('#aviso-calculo').textContent(),'Resultado: 3')
    })
  })
}
