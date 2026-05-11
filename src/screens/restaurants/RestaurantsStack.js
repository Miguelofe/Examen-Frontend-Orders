/* ============================================================
   EJERCICIO 2 (parcial): Registrar las pantallas de Orders
   en el navegador — necesario para poder navegar a ellas
   ============================================================

   React Navigation funciona como un mapa de pantallas.
   Si una pantalla no está registrada aquí, la app no sabe
   que existe y navigation.navigate() fallará.

   Lo que había que añadir para el examen:
   1. Importar OrdersScreen y EditOrderScreen
   2. Añadir sus Stack.Screen correspondientes
   ============================================================ */

import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'
import CreateProductScreen from './CreateProductScreen'
import CreateRestaurantScreen from './CreateRestaurantScreen'
import EditProductScreen from './EditProductScreen'
import EditRestaurantScreen from './EditRestaurantScreen'
import RestaurantDetailScreen from './RestaurantDetailScreen'
import RestaurantsScreen from './RestaurantsScreen'

// ── EJERCICIO 1 y 2: Importamos las nuevas pantallas ────────
// Sin estos imports, Stack.Screen no puede referenciarlas.
import OrdersScreen from '../orders/OrdersScreen'
import EditOrderScreen from '../orders/EditOrderScreen'

const Stack = createNativeStackNavigator()

export default function RestaurantsStack () {
  return (
    <Stack.Navigator>
      {/* Pantallas que ya existían — no hay que tocarlas */}
      <Stack.Screen
        name='RestaurantsScreen'
        component={RestaurantsScreen}
        options={{ title: 'My Restaurants' }} />
      <Stack.Screen
        name='RestaurantDetailScreen'
        component={RestaurantDetailScreen}
        options={{ title: 'Restaurant Detail' }} />
      <Stack.Screen
        name='CreateRestaurantScreen'
        component={CreateRestaurantScreen}
        options={{ title: 'Create Restaurant' }} />
      <Stack.Screen
        name='CreateProductScreen'
        component={CreateProductScreen}
        options={{ title: 'Create Product' }} />
      <Stack.Screen
        name='EditRestaurantScreen'
        component={EditRestaurantScreen}
        options={{ title: 'Edit Restaurant' }} />
      <Stack.Screen
        name='EditProductScreen'
        component={EditProductScreen}
        options={{ title: 'Edit Product' }} />

      {/* ── EJERCICIO 1: Pantalla de listado de pedidos ─────
          name='OrdersScreen' es el identificador que usamos en
          navigation.navigate('OrdersScreen', { id: restaurant.id })
          tanto en RestaurantDetailScreen como en EditOrderScreen. */}
      <Stack.Screen
        name='OrdersScreen'
        component={OrdersScreen}
        options={{ title: 'Restaurant Orders' }} />

      {/* ── EJERCICIO 2: Pantalla de edición de pedido ──────
          name='EditOrderScreen' es el identificador que usamos en
          navigation.navigate('EditOrderScreen', { orderId: item.id })
          desde el botón Edit de cada pedido en OrdersScreen. */}
      <Stack.Screen
        name='EditOrderScreen'
        component={EditOrderScreen}
        options={{ title: 'Edit order' }} />
    </Stack.Navigator>
  )
}
