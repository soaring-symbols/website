import { findAirlines, listAirlines } from 'soaring-symbols'

// Every airline in the package, sorted by name. With ?code=, every airline
// holding that IATA or ICAO code instead, the one /api/airlines/<code>
// returns first (SL: Thai Lion Air, then SAS Connect); add &former=true for
// the airlines that held it before too. ?cargo=true keeps only the cargo
// airlines and cargo brands, ?cargo=false only the others; ?business_model=
// only the airlines of that model (low-cost).
export default defineEventHandler((event) => {
  setApiHeaders(event)
  const origin = apiOrigin(event)
  const { code, former, cargo, business_model } = getQuery(event)
  const found =
    typeof code === 'string'
      ? findAirlines(code, { former: former === 'true' })
      : listAirlines()
  const kept = found
    .filter(
      (airline) =>
        (cargo !== 'true' && cargo !== 'false') ||
        !!airline.cargo === (cargo === 'true'),
    )
    .filter(
      (airline) =>
        typeof business_model !== 'string' ||
        airline.business_model === business_model,
    )
  const airlines = kept.map((airline) => toApiAirline(airline, origin))

  return { version: packageVersion, count: airlines.length, airlines }
})
