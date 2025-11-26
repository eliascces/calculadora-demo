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
