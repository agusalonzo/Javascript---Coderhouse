const RUTA_PRODUCTOS = "./data/productos.json"
const RUTA_IMAGENES = "./assets/img/"
const TIEMPO_BANNER_MS = 2000

let productos = []
let categoriaActiva = "todos"

const carrito = JSON.parse(localStorage.getItem("carrito")) || []

const contenedorProductos = document.getElementById("contenedor-productos")
const contadorCarrito = document.getElementById("contador-carrito")
const camposBusqueda = document.querySelectorAll(".campo-busqueda")
const selectOrden = document.getElementById("select-orden")
const botonesFiltro = document.querySelectorAll(".btn-filtro")
const enlacesCategoria = document.querySelectorAll(".enlace-categoria")
const bannerPromocion = document.getElementById("banner-promocion")

setTimeout(() => {
  if (bannerPromocion) {
    bannerPromocion.textContent = "🔔 ¡Abonando por transferencia tenés un 10% de descuento en toda la tienda!"
    bannerPromocion.className = "banner-activo"
  }
}, TIEMPO_BANNER_MS)

const guardarCarritoEnStorage = () => {
  localStorage.setItem("carrito", JSON.stringify(carrito))
}

const obtenerCantidadEnCarrito = (id) => {
  return carrito.find((item) => item.id === id)?.cantidad || 0
}

const actualizarContadorCarrito = () => {
  const totalItems = carrito.reduce((acumulado, { cantidad }) => acumulado + cantidad, 0)
  contadorCarrito.textContent = totalItems
}

const renderizarCatalogo = (lista) => {
  contenedorProductos.innerHTML = ""

  if (lista.length === 0) {
    contenedorProductos.innerHTML = "<p class='mensaje-vacio'>No se encontraron productos coincidentes.</p>"
    return
  }

  lista.forEach((producto) => {
    const { id, nombre, categoria, stock, precio, imagen } = producto
    const stockDisponible = stock - obtenerCantidadEnCarrito(id)

    const tarjeta = document.createElement("div")
    tarjeta.classList.add("tarjeta-producto")

    tarjeta.innerHTML = `
      <img src="${RUTA_IMAGENES}${imagen}" alt="${nombre}" class="imagen-producto" loading="lazy">
      <h3>${nombre}</h3>
      <p>Categoría: <strong>${categoria}</strong></p>
      <p>Stock disponible: <span id="stock-${id}">${stockDisponible}</span></p>
      <p class="precio">$${precio.toLocaleString("es-AR")}</p>
    `

    const boton = document.createElement("button")
    boton.innerText = stockDisponible === 0 ? "Sin stock" : "Agregar al carrito"
    boton.disabled = stockDisponible === 0

    boton.onclick = () => {
      agregarAlCarrito(producto)
    }

    tarjeta.appendChild(boton)
    contenedorProductos.appendChild(tarjeta)
  })
}

const agregarAlCarrito = (producto) => {
  const { id, nombre, precio, stock } = producto

  if (obtenerCantidadEnCarrito(id) >= stock) return

  const itemEnCarrito = carrito.find((item) => item.id === id)

  if (itemEnCarrito) {
    itemEnCarrito.cantidad++
  } else {
    carrito.push({ id, nombre, precio, stockMaximo: stock, cantidad: 1 })
  }

  guardarCarritoEnStorage()
  actualizarContadorCarrito()
  actualizarVistaCatalogo()

  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title: `Agregaste "${nombre}"`,
    showConfirmButton: false,
    timer: 1400
  })
}

const actualizarVistaCatalogo = () => {
  const texto = camposBusqueda[0].value.trim().toLowerCase()

  const filtrados = productos.filter(({ nombre, categoria }) => {
    const coincideTexto = nombre.toLowerCase().includes(texto) || categoria.toLowerCase().includes(texto)
    const coincideCategoria = categoriaActiva === "todos" || categoria === categoriaActiva
    return coincideTexto && coincideCategoria
  })

  if (selectOrden.value === "menor-precio") {
    filtrados.sort((productoA, productoB) => productoA.precio - productoB.precio)
  } else if (selectOrden.value === "mayor-precio") {
    filtrados.sort((productoA, productoB) => productoB.precio - productoA.precio)
  }

  renderizarCatalogo(filtrados)
}

const seleccionarCategoria = (categoria) => {
  categoriaActiva = categoria

  botonesFiltro.forEach((botonFiltro) => {
    botonFiltro.classList.toggle("activo", botonFiltro.dataset.categoria === categoria)
  })

  actualizarVistaCatalogo()
}

camposBusqueda.forEach((campoEscrito) => {
  campoEscrito.oninput = () => {
    camposBusqueda.forEach((campo) => {
      campo.value = campoEscrito.value
    })
    actualizarVistaCatalogo()
  }
})

selectOrden.onchange = actualizarVistaCatalogo

botonesFiltro.forEach((botonFiltro) => {
  botonFiltro.onclick = () => seleccionarCategoria(botonFiltro.dataset.categoria)
})

enlacesCategoria.forEach((enlace) => {
  enlace.onclick = (evento) => {
    evento.preventDefault()
    seleccionarCategoria(enlace.dataset.categoria)
  }
})

const pedirProductos = async () => {
  const respuesta = await fetch(RUTA_PRODUCTOS)
  if (!respuesta.ok) {
    throw new Error(`Error en la carga: ${respuesta.status}`)
  }
  return await respuesta.json()
}

const iniciarApp = async () => {
  contenedorProductos.innerHTML = "<p class='cargando'>⏳ Cargando productos...</p>"

  try {
    productos = await pedirProductos()
    actualizarVistaCatalogo()
  } catch (error) {
    contenedorProductos.innerHTML = `<p class='mensaje-error'>⚠️ ${error.message}</p>`
    Swal.fire({
      icon: "error",
      title: "Error de carga",
      text: "No se pudieron obtener los productos. Por favor recarga la página.",
      confirmButtonColor: "#d33"
    })
  } finally {
    actualizarContadorCarrito()
  }
}

iniciarApp()