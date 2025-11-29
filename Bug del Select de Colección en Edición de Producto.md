Actúa como desarrollador frontend de SSAIO (Next.js + Shadcn). Además del código, quiero un walkthrough corto explicando qué causaba el bug y cómo lo corregiste.

Tenemos un bug específico:

En la pantalla de edición de producto, el select de “Colección” (o “Collection”) usa un componente especial (tipo Combobox/Command de Shadcn).

Problema: los ítems del dropdown siempre aparecen deshabilitados y no se pueden seleccionar.

Otros selects en el sistema funcionan bien; el problema solo se da en este.

Tareas:

Localiza el componente exacto que se usa para el campo Colección en el formulario de producto (por ejemplo ProductCollectionSelect, CollectionCombobox, etc.).

Revisa:

El value que se pasa al componente.

El tipo de onValueChange o onSelect.

Si se está usando disabled o aria-disabled en los CommandItem/SelectItem.

Propón y aplica una solución mínima para que:

El usuario pueda seleccionar una colección.

Se muestre el valor seleccionado en el input.

Si es muy enredado con Command, reemplázalo temporalmente por un Select estándar de Shadcn (<Select>):

Opciones cargadas desde API o props.

value = collection.id o collection.slug.

onValueChange actualizando correctamente el campo en React Hook Form (setValue('collection', selectedId)).

Asegúrate de que:

El campo se integra bien con React Hook Form (si se usa).

No rompe validación del formulario de producto.

En el walkthrough, explica:

Qué estaba mal.

Qué patrón dejaste como estándar para selects similares.

