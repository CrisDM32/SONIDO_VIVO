import { useEffect, useState } from 'react'
import { consultarProductos } from '../service/catalogo.js'
import { fotoDeProducto } from '../data/fotosProductos.js'

function conImagen(producto) {
  const foto = fotoDeProducto(producto)
  return { ...producto, imagenes: foto ? [foto] : [] }
}

export const useProductos = () => {
  const [resultado, setResultado] = useState({ productos: [], estado: 'LOADING' })

  useEffect(() => {
    let vigente = true

    consultarProductos()
      .then((datos) => {
        if (vigente) setResultado({ productos: datos.map(conImagen), estado: 'SUCCESS' })
      })
      .catch(() => {
        if (vigente) setResultado({ productos: [], estado: 'ERROR' })
      })

    return () => {
      vigente = false
    }
  }, [])

  return resultado
}
