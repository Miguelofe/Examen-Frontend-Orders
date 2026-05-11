/* ============================================================
   EJERCICIO 2 (3 pts): Edición de pedido — RF.02
   ============================================================

   Esta pantalla permite al propietario editar la dirección de
   entrega y el precio de un pedido existente.

   Tecnologías clave:
   - Formik: gestiona el formulario (valores, errores, submit)
   - Yup: define las reglas de validación de los campos
   ============================================================ */

import React, { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, View, Pressable } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import * as yup from 'yup'
import { Formik } from 'formik'

// Funciones que hablan con el backend:
// - getById: carga los datos actuales del pedido
// - update: guarda los cambios en el backend
import { getById, update } from '../../api/OrderEndpoints'

import InputItem from '../../components/InputItem'
import TextRegular from '../../components/TextRegular'
import TextError from '../../components/TextError'
import * as GlobalStyles from '../../styles/GlobalStyles'
import { showMessage } from 'react-native-flash-message'

export default function EditOrderScreen ({ navigation, route }) {
  // Guardamos el pedido completo (necesitamos su ID y restaurantId para navegar después)
  const [order, setOrder] = useState({})

  // initialValues son los valores que Formik usará para rellenar el formulario.
  // Empiezan vacíos y se rellenan cuando llegan los datos del backend.
  const [initialValues, setInitialValues] = useState({ address: '', price: '' })

  // Errores que puede devolver el backend (ej: precio negativo rechazado por el servidor)
  const [backendErrors, setBackendErrors] = useState([])

  // ── Reglas de validación con Yup ────────────────────────────
  // Yup valida los campos ANTES de enviar al backend.
  // Si algo falla, Formik muestra el mensaje de error debajo del campo.
  const validationSchema = yup.object().shape({
    // address es obligatorio. Si está vacío → "Address is required"
    address: yup.string().required('Address is required'),
    // price debe ser un número, obligatorio, y estrictamente mayor que 0
    price: yup.number().required('Price is required').moreThan(0)
  })

  // ── Carga del pedido al montar la pantalla ───────────────────
  // route.params.orderId viene de la navegación (OrdersScreen lo pasó al navegar).
  // Cargamos el pedido del backend y rellenamos initialValues con sus datos actuales,
  // así el formulario aparece ya relleno con la info existente.
  useEffect(() => {
    async function fetchOrder () {
      try {
        const fetchedOrder = await getById(route.params.orderId)
        setOrder(fetchedOrder)
        setInitialValues({
          address: fetchedOrder.address,
          // price viene como número del backend, pero InputItem espera string
          price: fetchedOrder.price.toString()
        })
      } catch (error) {
        showMessage({
          message: `Error loading order ${route.params.orderId}. ${error}`,
          type: 'danger',
          style: GlobalStyles.flashStyle,
          titleStyle: GlobalStyles.flashTextStyle
        })
      }
    }
    fetchOrder()
  }, [route.params.orderId])

  // ── Función que guarda los cambios ───────────────────────────
  // Formik la llama cuando el usuario pulsa Save y las validaciones pasan.
  // values contiene los valores actuales del formulario { address, price }.
  const updateOrder = async (values) => {
    setBackendErrors([]) // Limpiamos errores previos del backend
    try {
      await update(order.id, values)
      showMessage({
        message: `Order ${order.id} updated successfully`,
        type: 'success',
        style: GlobalStyles.flashStyle,
        titleStyle: GlobalStyles.flashTextStyle
      })
      // Navegamos de vuelta al listado de pedidos del mismo restaurante.
      // dirty:true hace que useEffect se dispare de nuevo y recargue los pedidos actualizados.
      navigation.navigate('OrdersScreen', { id: order.restaurantId, dirty: true })
    } catch (error) {
      // Si el backend rechaza la petición, mostramos sus mensajes de error
      setBackendErrors(error.errors || [])
    }
  }

  // ── Formulario con Formik ────────────────────────────────────
  // enableReinitialize: permite que initialValues se actualice cuando llegan
  //   los datos del backend (si no, el formulario se quedaría vacío).
  // validationSchema: las reglas Yup de arriba
  // initialValues: los valores iniciales del formulario
  // onSubmit: la función que se llama al pulsar Save (si la validación pasa)
  return (
    <Formik
      enableReinitialize
      validationSchema={validationSchema}
      initialValues={initialValues}
      onSubmit={updateOrder}
    >
      {({ handleSubmit }) => (
        <ScrollView>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: '60%' }}>

              {/* Campo de dirección de entrega.
                  InputItem se conecta automáticamente a Formik usando el name="address" */}
              <InputItem name="address" label="Address:" />

              {/* Campo de precio. keyboardType="numeric" abre el teclado numérico en móvil */}
              <InputItem name="price" label="Price:" keyboardType="numeric" />

              {/* Errores que devuelve el backend (si los hay).
                  Los errores de Yup los gestiona InputItem internamente. */}
              {backendErrors.length > 0 &&
                backendErrors.map((error, index) => (
                  <TextError key={index}>{error.param} - {error.msg}</TextError>
                ))}

              {/* Botón de guardar. Llama a handleSubmit de Formik,
                  que primero valida con Yup y solo si todo está bien llama a updateOrder. */}
              <Pressable
                onPress={handleSubmit}
                style={({ pressed }) => [
                  {
                    backgroundColor: pressed
                      ? GlobalStyles.brandSuccessTap
                      : GlobalStyles.brandSuccess
                  },
                  styles.button
                ]}
              >
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name="content-save" color="white" size={20} />
                  <TextRegular textStyle={styles.text}>Save</TextRegular>
                </View>
              </Pressable>

            </View>
          </View>
        </ScrollView>
      )}
    </Formik>
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    height: 40,
    padding: 10,
    width: '100%',
    marginTop: 20,
    marginBottom: 20
  },
  text: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginLeft: 5
  }
})
