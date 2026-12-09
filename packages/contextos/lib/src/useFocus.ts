import { useEffect, useRef } from "react"

export function useFocus(seleccionado = false) {
    const inputRef = useRef(null)

    useEffect(() => {
        if (inputRef.current) {
            const input = inputRef.current as unknown as HTMLInputElement
            // Marca para QModal: al abrirse, devuelve aquí el foco que le quita `showModal()`.
            input.dataset.autofocus = seleccionado ? "seleccionar" : ""
            input.focus()
            if (seleccionado) {
                input.select()
            }
        }
    }, [])

    return inputRef
}