// The ICAO/NATO radiotelephony spelling alphabet, as pilots and controllers
// spell a letter over the radio (Alfa and Juliett as ICAO writes them)
export const NATO_ALPHABET = [
  'Alfa',
  'Bravo',
  'Charlie',
  'Delta',
  'Echo',
  'Foxtrot',
  'Golf',
  'Hotel',
  'India',
  'Juliett',
  'Kilo',
  'Lima',
  'Mike',
  'November',
  'Oscar',
  'Papa',
  'Quebec',
  'Romeo',
  'Sierra',
  'Tango',
  'Uniform',
  'Victor',
  'Whiskey',
  'X-ray',
  'Yankee',
  'Zulu',
] as const

// The digits 0–9 on the radio: nine is "niner", so it isn't heard as "five"
// or the German "nein"
export const NATO_DIGITS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Niner',
] as const

// The letter or digit a name files under in the A–Z filter, accents dropped
// (Ölüdeniz Air under O, 9 Air under 9)
export function initialOf(name: string) {
  return name.normalize('NFD').charAt(0).toUpperCase()
}
