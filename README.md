# Calculadora Demo

Calculadora web en español con temas **Gatitos** y **Espacio**. Conserva la operación al cambiar de tema. Los controles permiten copiar el resultado, recuperar operaciones recientes y activar Concentración para ocultar los efectos y silenciar el sonido.

## Temas

![Tema Gatitos con el resultado 65](docs/gatitos.webp)

![Tema Espacio con el resultado 65](docs/espacio.webp)

## Uso local

Requiere Node.js 22 o posterior. Ejecuta `npm run dev` y abre [la demo local](http://127.0.0.1:8140/). La aplicación carga sus recursos desde el proyecto.

Usa los botones o el teclado. Punto y coma introducen decimales. Enter o igual resuelve una operación, Escape limpia y Retroceso borra un dígito mientras escribes.

| Entrada | Resultado |
|---|---:|
| 0.1 + 0.2 | 0.3 |
| 200 + 10 % | 220 |
| 200 × 10 % | 20 |
| 200 ÷ 10 % | 2000 |

Las operaciones encadenadas se resuelven de izquierda a derecha. Véanse [las reglas del motor](docs/calculo.md) y [los créditos](assets/creditos.md).

## Pruebas

- `npm test` ejecuta las pruebas del motor.
- `npm ci`, `npx playwright install chromium` y `npm run test:navegador` preparan y ejecutan las pruebas en Chromium.
