// The values of the package's `business_model`, in its order, each with the
// label the site shows. A model the package adds later shows by its value
// until it is listed here.
export const BUSINESS_MODELS = [
  { value: 'full-service', label: 'Full-service' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'low-cost', label: 'Low-cost' },
  { value: 'ultra-low-cost', label: 'Ultra-low-cost' },
  { value: 'leisure', label: 'Leisure' },
  { value: 'charter', label: 'Charter' },
] as const

export const businessModelLabel = (model: string) =>
  BUSINESS_MODELS.find((item) => item.value === model)?.label ?? model
