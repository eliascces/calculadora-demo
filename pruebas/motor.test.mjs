import test from 'node:test'
import assert from 'node:assert/strict'
import { Calculadora } from '../js/calculadora.mjs'

test('suma y vuelve a cero', () => {
  const c = new Calculadora()
  c.agregarNumero('2')
  c.elegirOperacion('+')
  c.agregarNumero('3')
  c.calcular()
  assert.equal(c.actual, '5')
  c.limpiar()
  assert.equal(c.actual, '0')
})

function resolver(primero, operador, segundo) {
  const c = new Calculadora()
  ingresar(c, primero)
  c.elegirOperacion(operador)
  ingresar(c, segundo)
  c.calcular()
  return c
}

function ingresar(c, numero) {
  for (const digito of String(numero).replace('-', '')) c.agregarNumero(digito)
  if (Number(numero) < 0) c.cambiarSigno()
}

test('opera con positivos y negativos', () => {
  const casos = [[2, '+', -3, '-1'], [-4, '-', 5, '-9'], [-3, '×', -4, '12'], [8, '÷', -2, '-4']]
  for (const [a, op, b, esperado] of casos) assert.equal(resolver(a, op, b).actual, esperado)
})

test('redondea suma y diferencia decimal', () => {
  assert.equal(resolver('0.1', '+', '0.2').actual, '0.3')
  assert.equal(resolver('0.3', '-', '0.1').actual, '0.2')
})

test('reutiliza la precisión visible de productos y cocientes', () => {
  assert.equal(resolver('0.7', '×', '0.8').actual, '0.56')
  const c = resolver(1, '÷', 3)
  assert.equal(c.actual, '0.333333333333333')
  c.elegirOperacion('×')
  ingresar(c, 3)
  c.calcular()
  assert.equal(c.actual, '0.999999999999999')
})

test('mantiene visible el primer punto decimal', () => {
  let pantalla
  const c = new Calculadora((estado) => { pantalla = estado })
  ingresar(c, '12..')
  assert.equal(pantalla.actual, '12.')
})

test('normaliza ceros sin perder el signo de una entrada nueva', () => {
  const c = new Calculadora()
  c.cambiarSigno()
  ingresar(c, '02')
  assert.equal(c.actual, '-2')
})

test('borrar el último dígito negativo muestra cero', () => {
  const c = new Calculadora()
  ingresar(c, -7)
  c.borrar()
  assert.equal(c.actual, '0')
})

test('un dígito tras el resultado inicia una nueva entrada', () => {
  const c = resolver(2, '+', 3)
  ingresar(c, 4)
  assert.equal(c.actual, '4')
})

test('un operador tras el resultado usa el resultado anterior', () => {
  const c = resolver(2, '+', 3)
  c.elegirOperacion('×')
  ingresar(c, 2)
  c.calcular()
  assert.equal(c.actual, '10')
})

test('sustituye un operador antes de ingresar el segundo número', () => {
  const c = new Calculadora()
  ingresar(c, 8)
  c.elegirOperacion('×')
  c.elegirOperacion('÷')
  ingresar(c, 2)
  c.calcular()
  assert.equal(c.actual, '4')
})

test('encadena de izquierda a derecha y espera un segundo número', () => {
  const c = new Calculadora()
  ingresar(c, 2)
  c.elegirOperacion('+')
  c.calcular()
  assert.equal(c.operador, '+')
  ingresar(c, 3)
  c.elegirOperacion('×')
  ingresar(c, 4)
  c.calcular()
  assert.equal(c.actual, '20')
})

function porcentaje(operador) {
  const c = new Calculadora()
  ingresar(c, 200)
  c.elegirOperacion(operador)
  ingresar(c, 10)
  c.aplicarPorcentaje()
  c.calcular()
  return c.actual
}

test('suma y resta porcentajes relativos al primer valor', () => {
  assert.equal(porcentaje('+'), '220')
  assert.equal(porcentaje('-'), '180')
})

test('multiplica y divide por el porcentaje como fracción', () => {
  assert.equal(porcentaje('×'), '20')
  assert.equal(porcentaje('÷'), '2000')
})

test('avisa que no se puede dividir por cero', () => {
  const c = resolver(1, '÷', 0)
  assert.equal(c.fase, 'error')
  assert.equal(c.mensaje, 'No se puede dividir por cero')
})

test('empieza de nuevo al escribir tras el error', () => {
  const c = resolver(1, '÷', 0)
  ingresar(c, 5)
  assert.equal(c.actual, '5')
  assert.equal(c.fase, 'entrada')
})

test('limita entrada y permite recuperarse de un resultado enorme', () => {
  const c = new Calculadora()
  ingresar(c, '1234567890123456')
  assert.equal(c.actual, '123456789012345')
  for (let paso = 0; paso < 8 && c.fase !== 'error'; paso++) {
    c.elegirOperacion('×')
    ingresar(c, '999999999999999')
    c.calcular()
  }
  assert.equal(c.mensaje, 'Resultado fuera de rango')
  ingresar(c, 2)
  assert.equal(c.actual, '2')
})
