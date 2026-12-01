
const descuento = 0.90


class Producto {
  static id = 0
  constructor(categoria, nombre, stock, precio) {
    this.id = ++Producto.id
    this.categoria = categoria
    this.nombre = nombre
    this.stock = stock
    this.precio = precio
  }

  descuentoTransfer = () => {
    return this.precio * descuento
  }
}


let productos = []


const carrito = JSON.parse(localStorage.getItem("carrito")) ?? []


const contenedorProductos = document.getElementById("contenedor-productos")
const contenedorCarrito = document.getElementById("contenedor-carrito")
const totalCarrito = document.getElementById("total-carrito")
const checkTransferencia = document.getElementById("check-transferencia")
const inputBusqueda = document.getElementById("input-busqueda")
const formCheckout = document.getElementById("form-checkout")
const mensajeCheckout = document.getElementById("mensaje-checkout")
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
  } else {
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
        }
      }

      card.appendChild(boton)
      contenedorProductos.appendChild(card)
    })
  }
}

const renderizarCarrito = () => {
  contenedorCarrito.innerHTML = ""

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = "<p>El carrito está vacío.</p>"
    totalCarrito.textContent = "Total: $0"
  } else {
    carrito.forEach((item, index) => {
      const { nombre, precio } = item

      const fila = document.createElement("div")
      fila.classList.add("item-carrito")

      fila.innerHTML = `<span>${nombre} - $${precio}</span>`

      const botonQuitar = document.createElement("button")
      botonQuitar.innerText = "Quitar"

      botonQuitar.onclick = () => {
        const productoEnCatalogo = productos.find((p) => p.nombre === item.nombre)
        if (productoEnCatalogo) {
          productoEnCatalogo.stock++
        }

        carrito.splice(index, 1)
        guardarCarritoEnStorage()
        renderizarCarrito()
        aplicarFiltroBusqueda()
      }

      fila.appendChild(botonQuitar)
      contenedorCarrito.appendChild(fila)
    })
    calcularTotal()
  }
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

  try {
    if (carrito.length === 0) {
      throw new Error("Debes agregar al menos un producto al carrito para comprar.")
    }

    const inputNombre = document.getElementById("input-nombre")
    const nombreCliente = inputNombre.value.trim()

    if (nombreCliente === "") {
      throw new Error("Por favor completa tu nombre antes de finalizar la compra.")
    }

    const totalAbonado = calcularTotal()

    mensajeCheckout.className = "mensaje mensaje-exito"
    mensajeCheckout.textContent = `¡Muchas gracias por tu compra, ${nombreCliente}! Total abonado: $${totalAbonado.toLocaleString("es-AR")}. Te enviamos los detalles a tu email.`

    carrito.length = 0
    guardarCarritoEnStorage()
    renderizarCarrito()
    formCheckout.reset()
  } catch (error) {
    mensajeCheckout.className = "mensaje mensaje-error"
    mensajeCheckout.textContent = error.message
  } finally {

    aplicarFiltroBusqueda()
  }
}

const pedirProductos = () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const datos = [
        new Producto("Chocolate", "Bombon Nutella", 20, 4000),
        new Producto("Galleta", "Galletas Navideñas", 30, 10000),
        new Producto("Chocolate", "Choco Oreos", 15, 7000)
      ]

      if (datos.length > 0) {
        resolve(datos)
      } else {
        reject(new Error("No se pudo cargar el listado de productos."))
      }
    }, 1500)
  })
}

const iniciarApp = async () => {
  contenedorProductos.innerHTML = "<p class='cargando'>⏳ Cargando productos...</p>"

  try {
    productos = await pedirProductos()
    sincronizarStockConCarrito()
    renderizarCatalogo(productos)
  } catch (error) {
    contenedorProductos.innerHTML = `<p class='mensaje-error'>⚠️ ${error.message}</p>`
  } finally {
    renderizarCarrito()
  }
}

iniciarApp()
