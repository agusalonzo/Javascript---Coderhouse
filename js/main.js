const descuento = 0.90

let productos = []

const carrito = JSON.parse(localStorage.getItem("carrito")) ?? []

const contenedorProductos = document.getElementById("contenedor-productos")
const contenedorCarrito = document.getElementById("contenedor-carrito")
const totalCarrito = document.getElementById("total-carrito")
const checkTransferencia = document.getElementById("check-transferencia")
const inputBusqueda = document.getElementById("input-busqueda")
const formCheckout = document.getElementById("form-checkout")
const bannerPromocion = document.getElementById("banner-promocion")

setTimeout(() => {
  if (bannerPromocion) {
    bannerPromocion.textContent = "🔔 ¡Abonando por transferencia tenés un 10% de descuento en toda la tienda!"
    bannerPromocion.className = "banner-activo"
  }
}, 2500)

const guardarCarritoEnStorage = () => {
  localStorage.setItem("carrito", JSON.stringify(carrito))
}

const calcularTotal = () => {
  const pagaConTransfer = checkTransferencia.checked

  const total = carrito.reduce((acum, item) => {
    const precioFinal = pagaConTransfer ? (item.precio * descuento) : item.precio
    return acum + precioFinal
  }, 0)

  totalCarrito.textContent = `Total: $${total.toLocaleString("es-AR")}`
  return total
}

const sincronizarStockConCarrito = () => {
  carrito.forEach((itemEnCarrito) => {
    const prod = productos.find((p) => p.nombre === itemEnCarrito.nombre)
    if (prod && prod.stock > 0) {
      prod.stock--
    }
  })
}

const renderizarCatalogo = (lista) => {
  contenedorProductos.innerHTML = ""

  if (lista.length === 0) {
    contenedorProductos.innerHTML = "<p>No se encontraron productos.</p>"
    return
  }

  lista.forEach((producto) => {
    const { nombre, categoria, stock, precio } = producto

    const card = document.createElement("div")
    card.classList.add("tarjeta-producto")

    card.innerHTML = `
      <h3>${nombre}</h3>
      <p>Categoría: <strong>${categoria}</strong></p>
      <p>Stock disponible: ${stock}</p>
      <p class="precio">$${precio}</p>
    `

    const boton = document.createElement("button")
    boton.innerText = stock === 0 ? "Sin stock" : "Agregar al carrito"
    boton.disabled = stock === 0

    boton.onclick = () => {
      if (producto.stock > 0) {
        producto.stock--
        carrito.push(producto)
        guardarCarritoEnStorage()
        renderizarCarrito()
        aplicarFiltroBusqueda()

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: `Agregaste "${producto.nombre}"`,
          showConfirmButton: false,
          timer: 1500
        })
      }
    }

    card.appendChild(boton)
    contenedorProductos.appendChild(card)
  })
}

const renderizarCarrito = () => {
  contenedorCarrito.innerHTML = ""

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = "<p>El carrito está vacío.</p>"
    totalCarrito.textContent = "Total: $0"
    return
  }

  carrito.forEach((item, index) => {
    const { nombre, precio } = item

    const fila = document.createElement("div")
    fila.classList.add("item-carrito")

    fila.innerHTML = `<span>${nombre} - $${precio}</span>`

    const botonQuitar = document.createElement("button")
    botonQuitar.innerText = "Quitar"

    botonQuitar.onclick = () => {
      Swal.fire({
        title: `¿Quitar ${item.nombre}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, quitar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d"
      }).then((result) => {
        if (result.isConfirmed) {
          const productoEnCatalogo = productos.find((p) => p.nombre === item.nombre)
          if (productoEnCatalogo) {
            productoEnCatalogo.stock++
          }

          carrito.splice(index, 1)
          guardarCarritoEnStorage()
          renderizarCarrito()
          aplicarFiltroBusqueda()
        }
      })
    }

    fila.appendChild(botonQuitar)
    contenedorCarrito.appendChild(fila)
  })

  calcularTotal()
}

const aplicarFiltroBusqueda = () => {
  const texto = inputBusqueda.value.trim().toLowerCase()
  const filtrados = productos.filter((prod) =>
    prod.nombre.toLowerCase().includes(texto) ||
    prod.categoria.toLowerCase().includes(texto)
  )
  renderizarCatalogo(filtrados)
}

inputBusqueda.oninput = aplicarFiltroBusqueda
checkTransferencia.onchange = calcularTotal

formCheckout.onsubmit = (e) => {
  e.preventDefault()

  if (carrito.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Carrito vacío",
      text: "Debes agregar al menos un producto al carrito para comprar.",
      confirmButtonColor: "#856404"
    })
    return
  }

  const inputNombre = document.getElementById("input-nombre")
  const nombreCliente = inputNombre.value.trim()

  if (nombreCliente === "") {
    Swal.fire({
      icon: "info",
      title: "Dato incompleto",
      text: "Por favor completa tu nombre antes de finalizar la compra.",
      confirmButtonColor: "#856404"
    })
    return
  }

  const totalAbonado = calcularTotal()

  Swal.fire({
    icon: "success",
    title: "¡Compra confirmada!",
    text: `¡Muchas gracias por tu compra, ${nombreCliente}! Total abonado: $${totalAbonado.toLocaleString("es-AR")}. Te enviamos los detalles a tu email.`,
    confirmButtonColor: "#28a745"
  })

  carrito.length = 0
  guardarCarritoEnStorage()
  renderizarCarrito()
  formCheckout.reset()
  aplicarFiltroBusqueda()
}

const pedirProductos = async () => {
  const respuesta = await fetch("./productos.json")
  if (!respuesta.ok) {
    throw new Error(`Error en la carga: ${respuesta.status}`)
  }
  const datos = await respuesta.json()
  return datos
}

const iniciarApp = async () => {
  contenedorProductos.innerHTML = "<p class='cargando'>⏳ Cargando productos...</p>"

  try {
    productos = await pedirProductos()
    sincronizarStockConCarrito()
    renderizarCatalogo(productos)
  } catch (error) {
    contenedorProductos.innerHTML = `<p class='mensaje-error'>⚠️ ${error.message}</p>`
    Swal.fire({
      icon: "error",
      title: "Error de carga",
      text: "No se pudieron obtener los productos. Intenta recargar la página más tarde.",
      confirmButtonColor: "#d33"
    })
  } finally {
    renderizarCarrito()
  }
}

iniciarApp()
