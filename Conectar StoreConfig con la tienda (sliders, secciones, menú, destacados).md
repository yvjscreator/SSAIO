Actúa como desarrollador frontend de SSAIO (Next.js 14 App Router + Shadcn), con conocimiento del backend Django/DRF.
Además de implementar cambios, genera un walkthrough explicando:

Qué datos ya existían (sliders, secciones, menú, destacados).

Qué endpoints usas.

Cómo cambió el render de la tienda pública.

Problema actual
En /admin/store ya se pueden crear:

Sliders/banners.

Menú superior o lateral.

Sección de productos destacados.

Otras secciones de productos (por colección/categoría).

Pero en la tienda pública (store):

Esos cambios no tienen efecto: la home usa un layout casi fijo y no consume la configuración.

Objetivo
Hacer que la configuración de la web impacte realmente el diseño y contenido del Ecommerce público.

1. Endpoint unificado de Home
Si no existe, crea en el backend un endpoint tipo GET /api/store/home/ que devuelva:

hero_slider: lista de slides configurados.

sections: arreglo de secciones, cada una con:

type: featured, category, collection, etc.

title/label.

parámetros necesarios (id de categoría, id de colección, límite de productos).

menu: estructura del menú (items con label + url + tipo: categoría, link externo, etc.).

Si ya existen endpoints separados, puedes crear un pequeño “orquestador” que los consuma y combine para la Home.

2. Consumir la config en app/(store)/page.tsx
Modifica la página de Home del Ecommerce para que:

Haga fetch (server components) al endpoint /api/store/home/.

Renderice:

<HeroSlider slides={hero_slider} /> solo si hay slides.

Para cada entrada en sections:

Si type === 'featured' → mostrar productos destacados.

Si type === 'category' → productos de esa categoría.

Si type === 'collection' → productos de la colección.

3. Menú Superior o Lateral Dinámico
En (store)/layout.tsx:

Consumir la info de menu (puede venir de /api/store/config/ o de /api/store/home/).

Si la configuración dice “menú superior” → renderizar un header tradicional.

Si dice “menú lateral” → renderizar un layout con sidebar.

El menú debe respetar el orden y los ítems definidos en /admin/store.

4. Integración con colores y branding
Asegúrate de que el StoreThemeProvider:

Lea primary_color y secondary_color desde StoreConfig.

Inyecte estos valores como variables CSS (--color-primary, --color-secondary).

Que los componentes del store (botones, links destacados, header) usen esas variables.

El logo del Tenant debe mostrarse en el header del Ecommerce.

5. Validación
Después de implementar:

Desde /admin/store:

Cambia sliders, secciones, menú y colores.

Verifica:

Que al recargar la tienda pública:

Aparezcan los nuevos sliders.

Se vean las secciones configuradas.

El menú coincida con lo definido (superior o lateral).

Colores se actualicen.

En el walkthrough, deja claro:

Qué parte del código quedó encargada de mapear la config → UI.

Qué hay que tocar en el futuro si agregamos nuevos tipos de secciones.

