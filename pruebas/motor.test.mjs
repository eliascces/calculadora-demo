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
