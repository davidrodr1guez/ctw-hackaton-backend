# Contrato de inferencia

Servicio interno HTTP. Solo el BFF (`web/`) lo llama. La UI no tiene
esta URL.

Base: `http://127.0.0.1:8091` (demo)

## POST /classify

Request: `multipart/form-data` campo `photo` (jpeg/png/webp, ≤ 8 MiB).

Response 200:

```json
{
  "modelId": "clip-vit-base-patch32",
  "modelVersion": "openai/clip-vit-base-patch32",
  "threshold": 0.8,
  "proposedType": "lentejas",
  "proposedKit": "alimentacion",
  "confidence": 0.91,
  "outcome": "suggestion"
}
```

`proposedType` es un código del catálogo o `null`.
`proposedKit` es `alimentacion` | `aseo` | `invalido`.
`outcome`:

| Condición | outcome |
|-----------|---------|
| top = `invalido` | `invalid` |
| no hay score usable | `unusable` |
| confianza < threshold y tipo de catálogo | `low_confidence` |
| confianza ≥ threshold y tipo de catálogo | `suggestion` |

Response 400: imagen no decodificable o MIME/tamaño inválido. El BFF
no crea fila `Inference` en este caso.

## Semántica

- La respuesta es **inferencia**. El campo de negocio `isFact` en el
  BFF es siempre `false`.
- El servicio MUST NOT persistir la foto.
- `modelId` + `modelVersion` MUST coincidir con el checkpoint cargado.
- Un cambio de checkpoint es una nueva `modelVersion`; no reescribe
  inferencias previas (eso vive en PostgreSQL).
