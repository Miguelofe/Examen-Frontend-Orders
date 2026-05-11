/* ============================================================
   API — RestaurantEndpoints.js
   Funciones que hablan con el backend para restaurantes.
   Las dos últimas (getRestaurantOrders y getRestaurantAnalytics)
   son las que se añaden/usan en el examen.
   ============================================================ */

import { get, post, put, destroy } from './helpers/ApiRequestsHelper'

// Funciones que ya existían — no hay que tocarlas
function getAll () {
  return get('users/myrestaurants')
}

function getDetail (id) {
  return get(`restaurants/${id}`)
}

function getRestaurantCategories () {
  return get('restaurantCategories')
}

function create (data) {
  return post('restaurants', data)
}

function update (id, data) {
  return put(`restaurants/${id}`, data)
}

function remove (id) {
  return destroy(`restaurants/${id}`)
}

// ── EJERCICIO 1: Obtener pedidos de un restaurante ──────────
// Hace GET a /restaurants/:restaurantId/orders
// Devuelve un array con todos los pedidos del restaurante.
// La llama fetchRestaurantOrders() en OrdersScreen.
function getRestaurantOrders (restaurantId) {
  return get(`/restaurants/${restaurantId}/orders`)
}

// ── EJERCICIO 3: Obtener analíticas de un restaurante ───────
// Hace GET a /restaurants/:restaurantId/analytics
// Devuelve un objeto con esta estructura:
// {
//   restaurantId: 1,
//   numYesterdayOrders: 2,    ← pedidos realizados ayer
//   numPendingOrders: 1,      ← pedidos en estado pending
//   numDeliveredTodayOrders: 1, ← pedidos entregados hoy
//   invoicedToday: 65.0       ← euros facturados hoy
// }
// La llama fetchRestaurantAnalytics() en OrdersScreen.
function getRestaurantAnalytics (restaurantId) {
  return get(`/restaurants/${restaurantId}/analytics`)
}

export { getRestaurantOrders, getRestaurantAnalytics, getAll, getDetail, getRestaurantCategories, create, update, remove }
