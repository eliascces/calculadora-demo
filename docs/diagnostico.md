# Comportamiento inicial

Revisión del commit 0288916.

| Entrada | Resultado inicial | Resultado esperado |
|---|---|---|
| 0.1 + 0.2 | 0.30000000000000004 | 0.3 |
| 200 × 10 % | 4000 | 20 |
| 200 + 10 % desde el teclado | 200.1 | 220 |
| 2 + 3 = seguido de 4 | 54 | 4 |
| 8 × ÷ 2 | 0 | 4 |
| 1 ÷ 0 seguido de 5 | NaN | Entrada nueva con 5 |

Se reprodujeron los casos mediante el teclado en pantalla y los manejadores originales. La operación anterior, el audio y la escena se encontraban en el mismo script.

## Revisión visual con Impeccable

- La calculadora y su valor actual se identifican rápido. La operación anterior queda demasiado tenue.
- Las teclas de número se distinguen por superficie. El texto blanco de las operaciones amarillas requiere más contraste.
- El audio se representa con un emoji sin nombre descriptivo. Los nombres del teclado deben describir las acciones.
- El cuerpo bloquea el desplazamiento vertical. En una ventana baja el teclado puede quedar fuera del área navegable.
- Los gatos en movimiento son parte del carácter del proyecto. El teclado necesita un área libre y una opción de concentración.

## Revisión de los dos temas

Se comprobó la operación 42 + 23 en Gatitos y Espacio a 1280 × 800 y 375 × 812. El fondo queda detrás de los controles. En móvil el teclado va primero y la mascota se mueve debajo. La tipografía local se sirve con el tipo de archivo correspondiente.

El motor y las escenas cargan desde archivos locales. Las reacciones usan Web Animations y la escena sigue visible cuando esa API no está disponible.
