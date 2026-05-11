/* ============================================================
   API — OrderEndpoints.js
   Funciones que hablan con el backend para todo lo relacionado
   con pedidos. Este archivo ya estaba casi completo, solo había
   que entender qué hace cada función para usarlas bien.
   ============================================================ */

import { get, put, patch } from './helpers/ApiRequestsHelper'

// ── EJERCICIO 2: Actualizar un pedido ───────────────────────
// Hace un PUT a /orders/:orderId/by-owner con los nuevos datos.
// 'data' contiene { address, price } que viene del formulario Formik.
// Lo llama EditOrderScreen cuando el usuario pulsa Save.
function update (orderId, data) {
  return put(`orders/${orderId}/by-owner`, data)
}

// ── EJERCICIO 2: Obtener un pedido por ID ───────────────────
// Hace un GET a /orders/:orderId.
// Lo llama EditOrderScreen al montar para rellenar el formulario
// con los valores actuales del pedido.
function getById (orderId) {
  return get(`orders/${orderId}`)
}

// ── EJERCICIO 4: Avanzar el estado de un pedido ─────────────
// Según el estado actual del pedido, llama al endpoint correcto:
//   pending    → POST /orders/:id/confirm   (pending → in process)
//   in process → POST /orders/:id/send      (in process → sent)
//   sent       → POST /orders/:id/deliver   (sent → delivered)
//
// Si el pedido ya está en 'delivered', lanza un error porque
// no hay más estados a los que avanzar. Además, en OrdersScreen
// directamente no mostramos el botón Advance para pedidos delivered,
// así que esta rama default es solo una red de seguridad.
function nextStatus (order) {
  switch (order.status) {
    case 'pending':
      return patch(`/orders/${order.id}/confirm`)
    case 'in process':
      return patch(`/orders/${order.id}/send`)
    case 'sent':
      return patch(`/orders/${order.id}/deliver`)
    default:
      throw new Error('No further state transitions available')
  }
}

export { update, getById, nextStatus }
