/* ============================================================
   EJERCICIO 1 (3 pts): Listado de pedidos — RF.01
   EJERCICIO 3 (2 pts): Analíticas del restaurante — RF.03
   EJERCICIO 4 (2 pts): Cambio de estado de pedido — RF.04
   ============================================================ */

/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import { StyleSheet, View, FlatList, ImageBackground, Image, Pressable } from 'react-native'
import { showMessage } from 'react-native-flash-message'
import { MaterialCommunityIcons } from '@expo/vector-icons'

// Importamos las funciones que hablan con el backend:
// - getDetail: trae los detalles del restaurante (nombre, imagen, etc.)
// - getRestaurantAnalytics: trae las métricas (EJERCICIO 3)
// - getRestaurantOrders: trae la lista de pedidos (EJERCICIO 1)
import { getDetail, getRestaurantAnalytics, getRestaurantOrders } from '../../api/RestaurantEndpoints'

// nextStatus: avanza el estado de un pedido en el backend (EJERCICIO 4)
import { nextStatus } from '../../api/OrderEndpoints'

import TextRegular from '../../components/TextRegular'
import TextSemiBold from '../../components/TextSemibold'
import * as GlobalStyles from '../../styles/GlobalStyles'
import { API_BASE_URL } from '@env'

// Imágenes locales que representan cada estado del pedido
import pendingOrderImage from '../../../assets/order_status_pending.png'
import inProcessOrderImage from '../../../assets/order_status_in_process.png'
import sentOrderImage from '../../../assets/order_status_sent.png'
import deliveredOrderImage from '../../../assets/order_status_delivered.png'

import ImageCard from '../../components/ImageCard'

export default function OrdersScreen ({ navigation, route }) {
  // Estado para guardar los datos del restaurante (nombre, imagen, etc.)
  const [restaurant, setRestaurant] = useState({})

  // ── EJERCICIO 1 ──────────────────────────────────────────────
  // "Caja" donde guardamos la lista de pedidos que viene del backend.
  // Empieza vacía ({}) y se rellena cuando fetchRestaurantOrders termina.
  const [orders, setOrders] = useState({})

  // ── EJERCICIO 3 ──────────────────────────────────────────────
  // "Caja" para las analíticas. Empieza en null para saber si aún
  // no han llegado los datos (así evitamos mostrar valores raros).
  const [analytics, setAnalytics] = useState(null)

  // useEffect se ejecuta cada vez que la pantalla se monta o cambia la ruta.
  // Lanzamos las tres peticiones al backend en cuanto carga la pantalla.
  useEffect(() => {
    fetchRestaurantDetail()
    fetchRestaurantOrders()    // EJERCICIO 1
    fetchRestaurantAnalytics() // EJERCICIO 3
  }, [route])

  // ── EJERCICIO 3: Carga de analíticas ────────────────────────
  // Pide las analíticas al backend y las guarda en el estado.
  // Si algo falla, muestra un mensaje de error en pantalla.
  const fetchRestaurantAnalytics = async () => {
    try {
      const fetchedAnalytics = await getRestaurantAnalytics(route.params.id)
      setAnalytics(fetchedAnalytics)
    } catch (error) {
      showMessage({
        message: `There was an error while retrieving restaurant analytics (id ${route.params.id}). ${error}`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }

  // ── EJERCICIO 1: Carga de pedidos ───────────────────────────
  // Pide los pedidos del restaurante al backend y los guarda en el estado.
  // route.params.id es el ID del restaurante que nos pasó la pantalla anterior.
  const fetchRestaurantOrders = async () => {
    try {
      const fetchedOrders = await getRestaurantOrders(route.params.id)
      setOrders(fetchedOrders)
    } catch (error) {
      showMessage({
        message: `There was an error while retrieving restaurant orders (id ${route.params.id}). ${error}`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }

  // ── EJERCICIO 4: Cambiar el estado de un pedido ─────────────
  // Llama a nextStatus que hace la petición correcta al backend
  // dependiendo del estado actual del pedido (pending→in process→sent→delivered).
  // Después recarga pedidos Y analíticas porque ambas cosas cambian.
  const handleNextStatus = async (order) => {
    try {
      await nextStatus(order)
      showMessage({
        message: `Order ${order.id} status updated`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
      // Recargamos para que el listado y las métricas reflejen el nuevo estado
      fetchRestaurantOrders()
      fetchRestaurantAnalytics()
    } catch (error) {
      showMessage({
        message: `Error advancing order status. ${error}`,
        type: 'danger',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }

  // ── EJERCICIO 3: Renderizado de analíticas ──────────────────
  // Pinta la sección de métricas en una cuadrícula 2x2.
  // analyticsRow usa flexDirection:'row' para poner celdas lado a lado.
  // justifyContent:'space-around' las separa uniformemente.
  const renderAnalytics = () => {
    return (
      <View style={styles.analyticsContainer}>
          <View style={styles.analyticsRow}>
            {/* Celda superior izquierda: facturado hoy */}
            <View style={styles.analyticsCell}>
              <TextRegular textStyle={styles.text}>Invoiced today</TextRegular>
              <TextSemiBold textStyle={styles.text}>
                {analytics.invoicedToday.toFixed(2)}€
              </TextSemiBold>
            </View>
            {/* Celda superior derecha: pedidos pendientes */}
            <View style={styles.analyticsCell}>
              <TextRegular textStyle={styles.text}>#Pending orders</TextRegular>
              <TextSemiBold textStyle={styles.text}>
                {analytics.numPendingOrders}
              </TextSemiBold>
            </View>
          </View>

          <View style={styles.analyticsRow}>
            {/* Celda inferior izquierda: entregados hoy */}
            <View style={styles.analyticsCell}>
              <TextRegular textStyle={styles.text}>#Delivered today</TextRegular>
              <TextSemiBold textStyle={styles.text}>
                {analytics.numDeliveredTodayOrders}
              </TextSemiBold>
            </View>
            {/* Celda inferior derecha: pedidos de ayer */}
            <View style={styles.analyticsCell}>
              <TextRegular textStyle={styles.text}>#Yesterday orders</TextRegular>
              <TextSemiBold textStyle={styles.text}>
                {analytics.numYesterdayOrders}
              </TextSemiBold>
            </View>
          </View>
        </View>
    )
  }

  // Cabecera del FlatList: imagen del restaurante + analíticas
  const renderHeader = () => {
    return (
      <View>
        {/* Imagen de fondo con el nombre y logo del restaurante */}
        <ImageBackground source={(restaurant?.heroImage) ? { uri: API_BASE_URL + '/' + restaurant.heroImage, cache: 'force-cache' } : undefined} style={styles.imageBackground}>
          <View style={styles.restaurantHeaderContainer}>
            <TextSemiBold textStyle={styles.textTitle}>{restaurant.name}</TextSemiBold>
            <Image style={styles.image} source={restaurant.logo ? { uri: API_BASE_URL + '/' + restaurant.logo, cache: 'force-cache' } : undefined} />
            <TextRegular textStyle={styles.description}>{restaurant.description}</TextRegular>
            <TextRegular textStyle={styles.description}>{restaurant.restaurantCategory ? restaurant.restaurantCategory.name : ''}</TextRegular>
          </View>
        </ImageBackground>

        {/* EJERCICIO 3: Solo mostramos las analíticas cuando ya han llegado
            (analytics !== null). Así evitamos errores al intentar leer
            propiedades de un objeto que aún no existe. */}
        { analytics !== null && renderAnalytics() }
      </View>
    )
  }

  // Devuelve la imagen correcta según el estado del pedido.
  // Cada estado tiene su propia imagen local importada arriba.
  const getOrderImage = (status) => {
    switch (status) {
      case 'pending':
        return pendingOrderImage
      case 'in process':
        return inProcessOrderImage
      case 'sent':
        return sentOrderImage
      case 'delivered':
        return deliveredOrderImage
    }
  }

  // ── EJERCICIO 1 + 2 + 4: Pintado de cada pedido ─────────────
  // Recibe un pedido (item) y lo muestra con ImageCard.
  // Incluye los botones de Edit (ej.2) y Advance (ej.4).
  const renderOrder = ({ item }) => {
    return (
      <ImageCard
        imageUri={getOrderImage(item.status)}
        title={`Order created at ${item.createdAt}`}
      >
        <TextRegular numberOfLines={2}>Status: {item.status}</TextRegular>
        <TextRegular numberOfLines={2}>Address: {item.address}</TextRegular>
        <TextSemiBold>{item.price.toFixed(2)}€</TextSemiBold>

        <View style={styles.actionButtonsContainer}>

          {/* ── EJERCICIO 2: Botón de edición ──────────────────
              Al pulsar navega a EditOrderScreen pasando el ID del pedido.
              La pantalla de edición usará ese ID para cargar los datos actuales. */}
          <Pressable
            onPress={() => navigation.navigate('EditOrderScreen', { orderId: item.id })}
            style={({ pressed }) => [
              {
                backgroundColor: pressed
                  ? GlobalStyles.brandBlueTap
                  : GlobalStyles.brandBlue
              },
              styles.actionButton
            ]}>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center' }}>
              <MaterialCommunityIcons name='pencil' color={'white'} size={20}/>
              <TextRegular textStyle={styles.text}>Edit</TextRegular>
            </View>
          </Pressable>

          {/* ── EJERCICIO 4: Botón de avance de estado ─────────
              Solo se muestra si el pedido NO está en 'delivered'.
              Los pedidos ya entregados no pueden cambiar más de estado,
              así que directamente no pintamos el botón para ellos. */}
          {item.status !== 'delivered' &&
            <Pressable
              onPress={() => handleNextStatus(item)}
              style={({ pressed }) => [
                {
                  backgroundColor: pressed
                    ? GlobalStyles.brandGreenTap
                    : GlobalStyles.brandGreen
                },
                styles.actionButton
              ]}>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center' }}>
                {/* El icono 'skip-next' es el que pide el enunciado para Advance */}
                <MaterialCommunityIcons name='skip-next' color={'white'} size={20}/>
                <TextRegular textStyle={styles.text}>Advance</TextRegular>
              </View>
            </Pressable>
          }
        </View>
      </ImageCard>
    )
  }

  // Mensaje que se muestra si el restaurante no tiene pedidos
  const renderEmptyOrdersList = () => {
    return (
      <TextRegular textStyle={styles.emptyList}>
        This restaurant has no orders yet.
      </TextRegular>
    )
  }

  // Carga los datos básicos del restaurante (nombre, logo, imagen de fondo)
  const fetchRestaurantDetail = async () => {
    try {
      const fetchedRestaurant = await getDetail(route.params.id)
      setRestaurant(fetchedRestaurant)
    } catch (error) {
      showMessage({
        message: `There was an error while retrieving restaurant details (id ${route.params.id}). ${error}`,
        type: 'error',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
    }
  }

  // ── EJERCICIO 1: FlatList principal ─────────────────────────
  // FlatList es el componente de React Native para listas eficientes.
  // - ListHeaderComponent: lo que aparece arriba (imagen del restaurante + analíticas)
  // - ListEmptyComponent: lo que aparece si data está vacío
  // - data: el array de pedidos
  // - renderItem: cómo pintar cada pedido
  // - keyExtractor: clave única para cada elemento (obligatorio en FlatList)
  return (
    <FlatList
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmptyOrdersList}
      style={styles.container}
      data={orders}
      renderItem={renderOrder}
      keyExtractor={item => item.id.toString()}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  restaurantHeaderContainer: {
    height: 250,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    flexDirection: 'column',
    alignItems: 'center'
  },
  imageBackground: {
    flex: 1,
    resizeMode: 'cover',
    justifyContent: 'center'
  },
  image: {
    height: 100,
    width: 100,
    margin: 10
  },
  description: {
    color: 'white'
  },
  textTitle: {
    fontSize: 20,
    color: 'white'
  },
  emptyList: {
    textAlign: 'center',
    padding: 50
  },
  text: {
    fontSize: 16,
    color: 'white',
    alignSelf: 'center',
    marginLeft: 5
  },
  actionButton: {
    borderRadius: 8,
    height: 40,
    marginTop: 12,
    margin: '1%',
    padding: 10,
    alignSelf: 'center',
    flexDirection: 'column',
    width: '50%'
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    bottom: 5,
    position: 'absolute',
    width: '90%'
  },
  // ── EJERCICIO 3: Estilos de las analíticas ──────────────────
  analyticsContainer: {
    backgroundColor: GlobalStyles.brandPrimaryTap,
    paddingVertical: 10
  },
  analyticsRow: {
    // flexDirection:'row' pone las dos celdas una al lado de la otra (horizontal)
    flexDirection: 'row',
    // justifyContent:'space-around' las separa con espacio uniforme
    justifyContent: 'space-around'
  },
  analyticsCell: {
    margin: 5,
    color: 'white',
    fontSize: 12,
    width: '45%', // Cada celda ocupa casi la mitad del ancho
    backgroundColor: GlobalStyles.brandPrimary,
    borderRadius: 8,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.41,
    shadowRadius: 3.11,
    elevation: 2
  }
})
