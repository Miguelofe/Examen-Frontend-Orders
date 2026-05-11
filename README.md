# Examen DeliverUS — Solución comentada

## Qué hay en este ZIP

Contiene los **5 archivos que había que modificar o entender** en el examen,
con comentarios explicando cada decisión. Solo el frontend (la parte de React Native).

---

## Mapa rápido de archivos → ejercicios

| Archivo | Ejercicio(s) |
|---|---|
| `src/screens/orders/OrdersScreen.js` | EJ1 (listado), EJ3 (analíticas), EJ4 (cambio estado) |
| `src/screens/orders/EditOrderScreen.js` | EJ2 (edición de pedido) |
| `src/screens/restaurants/RestaurantsStack.js` | EJ1+2 (registrar pantallas en el navegador) |
| `src/screens/restaurants/RestaurantDetailScreen.js` | EJ1 (botón "Check orders") |
| `src/api/OrderEndpoints.js` | EJ2 (update, getById), EJ4 (nextStatus) |
| `src/api/RestaurantEndpoints.js` | EJ1 (getRestaurantOrders), EJ3 (getRestaurantAnalytics) |

---

## Patrón que se repite en TODOS los ejercicios

```
1. useState([])         → caja donde guardas los datos
2. useEffect(...)       → se ejecuta al cargar la pantalla
3. fetch del backend    → pides los datos y los metes en la caja
4. render en JSX        → pintas lo que hay en la caja
5. botón → función      → el botón llama a una función que actúa en el backend
                          y luego recarga la caja
```

---

## Ejercicio 1 — Listado de pedidos (3 pts) — `OrdersScreen.js`

**Caja de datos:**
```js
const [orders, setOrders] = useState({})
```

**Petición al backend:**
```js
const fetchRestaurantOrders = async () => {
  const fetchedOrders = await getRestaurantOrders(route.params.id)
  setOrders(fetchedOrders)
}
```

**FlatList para pintar la lista:**
```jsx
<FlatList
  data={orders}
  renderItem={renderOrder}        // cómo pinta cada pedido
  ListHeaderComponent={renderHeader}  // cabecera: imagen + analíticas
  ListEmptyComponent={renderEmptyOrdersList}  // si no hay pedidos
  keyExtractor={item => item.id.toString()}
/>
```

---

## Ejercicio 2 — Edición de pedido (3 pts) — `EditOrderScreen.js` + `RestaurantsStack.js`

**Dos cosas necesarias:**
1. Registrar `EditOrderScreen` en `RestaurantsStack.js` (sin esto la app no sabe que existe)
2. El botón Edit en cada pedido de `OrdersScreen`:
   ```js
   navigation.navigate('EditOrderScreen', { orderId: item.id })
   ```

**En `EditOrderScreen.js`:**
- `Formik` gestiona el formulario
- `Yup` valida (address obligatorio, price > 0)
- `enableReinitialize` permite que el form se rellene cuando llegan los datos del backend
- Al guardar navega con `dirty: true` para forzar recarga del listado

---

## Ejercicio 3 — Analíticas (2 pts) — `OrdersScreen.js`

**Caja:**
```js
const [analytics, setAnalytics] = useState(null)  // null = aún no han llegado
```

**Petición:**
```js
const fetchedAnalytics = await getRestaurantAnalytics(route.params.id)
setAnalytics(fetchedAnalytics)
```

**Cuadrícula 2x2:**
```jsx
<View style={styles.analyticsRow}>   // flexDirection:'row' → lado a lado
  <View style={styles.analyticsCell}>...</View>
  <View style={styles.analyticsCell}>...</View>
</View>
```

La clave del estilo: `flexDirection: 'row'` + `justifyContent: 'space-around'`

Solo se muestra cuando `analytics !== null`:
```jsx
{ analytics !== null && renderAnalytics() }
```

---

## Ejercicio 4 — Cambio de estado (2 pts) — `OrdersScreen.js`

**Botón Advance solo si NO está delivered:**
```jsx
{item.status !== 'delivered' &&
  <Pressable onPress={() => handleNextStatus(item)}>
    <MaterialCommunityIcons name='skip-next' .../>
    Advance
  </Pressable>
}
```

**`nextStatus` en `OrderEndpoints.js` elige el endpoint según el estado:**
```
pending    → /orders/:id/confirm
in process → /orders/:id/send
sent       → /orders/:id/deliver
```

Tras cambiar el estado hay que recargar TANTO pedidos COMO analíticas porque ambas cosas cambian.
