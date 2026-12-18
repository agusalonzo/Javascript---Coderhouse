const DESCUENTO_TRANSFERENCIA = 0.90

const carrito = JSON.parse(localStorage.getItem("carrito")) ?? []

const contenedorCarrito = document.getElementById("contenedor-carrito")
const totalCarrito = document.getElementById("total-carrito")
const checkTransferencia = document.getElementById("check-transferencia")
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito")
const formCheckout = document.getElementById("form-checkout")

const guardarCarritoEnStorage = () => {
  localStorage.setItem("carrito", JSON.stringify(carrito))
}

const calcularTotal = () => {
  const pagaConTransfer = checkTransferencia.checked

  const total = carrito.reduce((acum, { precio, cantidad }) => {
    const subtotal = pagaConTransfer ? (precio * DESCUENTO_TRANSFERENCIA * cantidad) : (precio * cantidad)
    return acum + subtotal
  }, 0)

  totalCarrito.textContent = `Total: $${Math.round(total).toLocaleString("es-AR")}`
  return Math.round(total)
}

const modificarCantidad = (id, delta) => {
  const item = carrito.find((prod) => prod.id === id)
  if (!item) return

  item.cantidad += delta

  if (item.cantidad <= 0) {
    const index = carrito.findIndex((prod) => prod.id === id)
    carrito.splice(index, 1)
  }

  guardarCarritoEnStorage()
  renderizarCarrito()
}

const eliminarProducto = (id, nombre) => {
  Swal.fire({
    title: `¿Eliminar ${nombre}?`,
    text: "Se quitarán todas las unidades de este producto.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d"
  }).then((result) => {
    if (result.isConfirmed) {
      const index = carrito.findIndex((prod) => prod.id === id)
      if (index !== -1) {
        carrito.splice(index, 1)
        guardarCarritoEnStorage()
        renderizarCarrito()
      }
    }
  })
}

const renderizarCarrito = () => {
  contenedorCarrito.innerHTML = ""

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = `
      <div class="carrito-vacio">
        <p>Tu carrito está vacío.</p>
        <a href="../index.html" class="btn-principal">Ir a comprar</a>
      </div>
    `
    totalCarrito.textContent = "Total: $0"
    btnVaciarCarrito.disabled = true
    return
  }

  btnVaciarCarrito.disabled = false

  carrito.forEach((item) => {
    const { id, nombre, precio, cantidad } = item

    const fila = document.createElement("div")
    fila.classList.add("item-carrito")

    fila.innerHTML = `
      <div class="info-item">
        <strong>${nombre}</strong>
        <span>$${precio.toLocaleString("es-AR")} c/u</span>
      </div>
      <div class="controles-cantidad">
        <button class="btn-cantidad" id="restar-${id}">-</button>
        <span class="valor-cantidad">${cantidad}</span>
        <button class="btn-cantidad" id="sumar-${id}">+</button>
      </div>
      <span class="subtotal-item">$${(precio * cantidad).toLocaleString("es-AR")}</span>
    `

    const botonEliminar = document.createElement("button")
    botonEliminar.innerText = "🗑️"
    botonEliminar.classList.add("btn-eliminar")
    botonEliminar.onclick = () => eliminarProducto(id, nombre)

    fila.appendChild(botonEliminar)
    contenedorCarrito.appendChild(fila)

    fila.querySelector(`#restar-${id}`).onclick = () => modificarCantidad(id, -1)
    fila.querySelector(`#sumar-${id}`).onclick = () => modificarCantidad(id, 1)
  })

  calcularTotal()
}

btnVaciarCarrito.onclick = () => {
  if (carrito.length === 0) return

  Swal.fire({
    title: "¿Vaciar todo el carrito?",
    text: "Esta acción no se puede deshacer.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, vaciar",
    cancelButtonText: "Cancelar",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d"
  }).then((result) => {
    if (result.isConfirmed) {
      carrito.length = 0
      guardarCarritoEnStorage()
      renderizarCarrito()

      Swal.fire({
        icon: "success",
        title: "Carrito vaciado",
        timer: 1200,
        showConfirmButton: false
      })
    }
  })
}

checkTransferencia.onchange = calcularTotal

formCheckout.onsubmit = (e) => {
  e.preventDefault()

  if (carrito.length === 0) {
    Swal.fire({
      icon: "warning",
      title: "Carrito vacío",
      text: "Agrega al menos un producto antes de confirmar la compra.",
      confirmButtonColor: "#856404"
    })
    return
  }

  const inputNombre = document.getElementById("input-nombre")
  const nombreCliente = inputNombre.value.trim()

  if (nombreCliente === "") {
    Swal.fire({
      icon: "info",
      title: "Nombre requerido",
      text: "Por favor ingresa tu nombre completo.",
      confirmButtonColor: "#856404"
    })
    return
  }

  const totalAbonado = calcularTotal()

  Swal.fire({
    icon: "success",
    title: "¡Compra realizada con éxito!",
    text: `¡Muchas gracias, ${nombreCliente}! El total de tu pedido es $${totalAbonado.toLocaleString("es-AR")}. Te enviamos los detalles a tu casilla de correo.`,
    confirmButtonColor: "#28a745"
  }).then(() => {
    carrito.length = 0
    guardarCarritoEnStorage()
    renderizarCarrito()
    formCheckout.reset()
  })
}

renderizarCarrito()
