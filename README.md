# Atendido Auto - Automatización Playwright

Automatización de pruebas end-to-end para la app Flutter Web **Éxito Atendido** usando Playwright.

## Requisitos

- Node.js 18+
- npm
- Google Chrome

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/Karina0517/auto-at.git

# 2. Entrar al directorio
cd auto-at

# 3. Instalar dependencias
npm install

# 4. Instalar navegadores de Playwright
npx playwright install --with-deps
```

## Ejecutar pruebas

```bash
# Todas las pruebas en modo headless
npm test

# Una flujo específico
npm run test:login
npm run test:datos
npm run test:checkout

# Con navegador visible (modo headed)
npm run test:headed:login

# Depuración con inspector
npm run test:debug

# Ver reporte HTML
npm run report
```

## Estructura

```
data/       → Datos de prueba (usuarios, config)
fixtures/   → Fixtures de Playwright (inyección de dependencias)
pages/      → Page Objects (cada pantalla de la app)
tests/      → Archivos de prueba (*.spec.js)
utils/      → Utilidades (helpers para Flutter, carga de datos)
```

## Proyectos

- **chromium** → Headless (sin interfaz gráfica)
- **headed** → Con navegador visible
