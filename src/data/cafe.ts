/**
 * Menú de NAVE Café. Precios en USD, tomados de menu-figma/precios_referencia.md (7 dic 2026).
 * Este es el único archivo con productos y precios: para ajustar algo, se cambia aquí.
 * `precios` tiene un valor, o dos cuando el producto viene en dos tamaños (ver `tamanos` de la sección).
 * Pendientes de confirmar con Ángel: «Pie de manzana» o «Pie de higo», y cinco productos que solo
 * están en el sitio actual (Órbita, Houston, Pan con pollo, Pupusa revuelta, Semita de piña): no se agregan.
 */
export type Producto = { id: string; nombre: string; precios: number[]; nota?: string; extra?: boolean }
export type Seccion = { id: string; codigo: string; titulo: string; grupo: 'bebidas' | 'acompanar'; tamanos?: [string, string]; items: Producto[] }
export type Pestana = { etiqueta: string; seccion: string }

const p = (id: string, nombre: string, precios: number[], nota?: string): Producto => ({ id, nombre, precios, nota })

export const SECCIONES: Seccion[] = [
  { id: 'esp', codigo: 'ESP', titulo: 'Espresso', grupo: 'bebidas', items: [
    p('esp-s', 'Espresso sencillo', [2]), p('esp-d', 'Espresso doble', [3]), p('mac-s', 'Macchiato sencillo', [2.5]),
    p('mac-d', 'Macchiato doble', [4]), p('cortado', 'Cortado', [2.75]), p('affogato', 'Affogato', [4.5])] },
  { id: 'fil', codigo: 'FIL', titulo: 'Métodos de filtrado', grupo: 'bebidas', items: [
    p('v60', 'V60 (Neo y Switch)', [4.25]), p('chemex', 'Chemex', [4.75]), p('origami', 'Origami', [4.25]), p('french', 'French Press', [4.25])] },
  { id: 'ccf', codigo: 'CCF', titulo: 'Calientes con café', grupo: 'bebidas', tamanos: ['8 oz', '12 oz'], items: [
    p('americano', 'Americano', [2.25, 2.75]), p('cappuccino', 'Cappuccino', [3.25, 3.75]), p('latte', 'Latte', [3.5, 4]),
    p('mocha', 'Mocha', [4, 4.5]), p('latte-sab', 'Latte saborizado', [4, 4.5], 'Consultá sabores')] },
  { id: 'scf', codigo: 'SCF', titulo: 'Calientes sin café', grupo: 'bebidas', tamanos: ['8 oz', '12 oz'], items: [
    p('choco', 'Chocolate de origen', [3.75, 4.25]), p('chai', 'Chai latte', [4, 4.5]), p('matcha', 'Matcha latte', [4.25, 4.75]),
    p('te', 'Té de especialidad de la casa', [3.75, 4.25], 'Consultá disponibilidad')] },
  { id: 'fri', codigo: 'FRI', titulo: 'Bebidas frías', grupo: 'bebidas', tamanos: ['12 oz', '16 oz'], items: [
    p('frappe', 'Frappe latte', [4.5, 5]), p('frappe-sab', 'Frappe latte saborizado', [5, 5.5], 'Consultá sabores'),
    p('iced-coffee', 'Iced coffee', [3, 3.5]), p('iced-latte', 'Iced latte', [3.75, 4.25]), p('iced-mocha', 'Iced mocha', [4.25, 4.75]),
    p('iced-latte-sab', 'Iced latte saborizado', [4.25, 4.75], 'Consultá sabores'), p('coldbrew', 'Coldbrew de autor', [4.5, 5])] },
  { id: 'ext', codigo: 'EXT', titulo: 'Extras', grupo: 'bebidas', items: [
    { ...p('x-shot', 'Shot de espresso', [0.75]), extra: true }, { ...p('x-leche', 'Leche vegetal', [0.75], 'Avena, almendra o soya'), extra: true },
    { ...p('x-jarabe', 'Jarabe de sabor', [0.5], 'Vainilla, caramelo o avellana'), extra: true }] },
  { id: 'snk', codigo: 'SNK', titulo: 'Snacks', grupo: 'acompanar', items: [
    p('croissant', 'Croissant', [3]), p('bagel', 'Bagel', [3.5], 'Consultá la variedad disponible')] },
  { id: 'pan', codigo: 'PAN', titulo: 'Panadería', grupo: 'acompanar', items: [
    p('quesadilla', 'Quesadilla', [2.75]), p('loaf', 'Loaf del día', [3]), p('alfajores', 'Alfajores', [2.25])] },
  { id: 'pos', codigo: 'POS', titulo: 'Postres', grupo: 'acompanar', items: [
    p('brownie', 'Brownie', [3.5]), p('zanahoria', 'Pastel de zanahoria', [4.25]), p('tiramisu', 'Tiramisú', [4.5]),
    p('pie', 'Pie de manzana', [4.25]), p('cheesecake', 'Cheesecake', [4.5]), p('galletas', 'Galletas artesanales', [2.5])] },
]

export const PESTANAS: Pestana[] = [
  { etiqueta: 'Espresso', seccion: 'esp' }, { etiqueta: 'Filtrado', seccion: 'fil' }, { etiqueta: 'Calientes', seccion: 'ccf' },
  { etiqueta: 'Frías', seccion: 'fri' }, { etiqueta: 'Extras', seccion: 'ext' }, { etiqueta: 'Para acompañar', seccion: 'snk' }, { etiqueta: 'Postres', seccion: 'pos' },
]

export const usd = (n: number) => `$${n.toFixed(2)}`
