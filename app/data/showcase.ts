import type { EcosystemEntry } from '~/data/ecosystem'

// Projects outside this one, open source or not, that show airlines with
// its marks, listed on the Used by page by name, the featured ones first; one
// that stopped using them is dropped. Unlike the ecosystem's community
// entries, they are not ways to use the marks but things made with them: each
// gets the same card, with its site if it has one, its source if open, and no
// slideover. A project is listed once its README, notices or credits page
// names Soaring Symbols, or its author shows it in GitHub Discussions, its
// repository, if public, is at least a month old, and it is still being
// worked on.
export type ShowcaseEntry = Pick<
  EcosystemEntry,
  'id' | 'name' | 'author' | 'icon' | 'description' | 'link' | 'source'
> & {
  // Shown on the homepage too, beside a link to the whole list; keep it to
  // two or four, so the homepage's two columns come out even
  featured?: boolean
}

export const showcase: ShowcaseEntry[] = [
  {
    id: 'aria-icons',
    name: 'Aria Icons',
    author: { name: 'LeulAria', to: 'https://github.com/LeulAria' },
    icon: 'solar:widget-4-linear',
    description:
      'A search over a million SVG icons, on its website or from an AI assistant through its MCP server, with Soaring Symbols’ airline icons and logos among them.',
    link: { label: 'Website', to: 'https://icons.leularia.com' },
    source: 'https://github.com/LeulAria/Aria-Icons',
  },
  {
    id: 'airtrail',
    featured: true,
    name: 'AirTrail',
    author: { name: 'johanohly', to: 'https://github.com/johanohly' },
    icon: 'solar:routing-2-linear',
    description:
      'A self-hosted personal flight tracker: log every flight and see them on a map and in statistics, with Soaring Symbols’ icons for the airlines.',
    link: { label: 'Website', to: 'https://airtrail.johan.ohly.dk/' },
    source: 'https://github.com/johanohly/AirTrail',
  },
  {
    id: 'boarding-pass-scanner',
    name: 'Boarding Pass Scanner',
    author: { name: 'amandeep-oss', to: 'https://github.com/amandeep-oss' },
    icon: 'solar:barcode-scan-linear',
    description:
      'An Android app that reads what a boarding pass encodes and keeps a flight log, with many of its airline marks from Soaring Symbols.',
    link: {
      label: 'Google Play',
      to: 'https://play.google.com/store/apps/details?id=ca.amandeep.bcbpscanner',
    },
    source: 'https://github.com/amandeep-oss/BoardingPassScanner',
  },
  {
    id: 'briefingx',
    name: 'BriefingX',
    author: { name: 'ritiiqmsfs', to: 'https://github.com/ritiiqmsfs' },
    icon: 'solar:checklist-minimalistic-linear',
    description:
      'Departure and arrival briefings for MSFS 2024 and X-Plane 12 from your SimBrief flight plan, with the airline’s Soaring Symbols logo in the top bar.',
    link: {
      label: 'Download',
      to: 'https://github.com/ritiiqmsfs/BriefingX/releases/latest',
    },
    source: 'https://github.com/ritiiqmsfs/BriefingX',
  },
  {
    id: 'flightcost',
    name: 'FlightCost',
    author: { name: 'BormatovD', to: 'https://github.com/BormatovD' },
    icon: 'solar:calculator-minimalistic-linear',
    description:
      'What a flight costs to operate and the fare it breaks even at, with route network planning and demand forecasts, bundling airline icons from Soaring Symbols.',
    link: { label: 'Website', to: 'https://flightcost.app' },
    source: 'https://github.com/BormatovD/FlightCost',
  },
  {
    id: 'flightdesk',
    name: 'FlightDesk',
    author: { name: 'BadWasabeee', to: 'https://github.com/BadWasabeee' },
    icon: 'solar:monitor-linear',
    description:
      'A native macOS desktop widget showing the aircraft flying overhead, with Soaring Symbols’ icons first and the only logos in its App Store build.',
    source: 'https://github.com/BadWasabeee/flightdesk',
  },
  {
    id: 'fly-log',
    name: 'fly-log',
    author: {
      name: 'FedericoTartarini',
      to: 'https://github.com/FedericoTartarini',
    },
    icon: 'solar:point-on-map-linear',
    description:
      'A free, open-source flight tracker that maps your journeys and travel statistics, with Soaring Symbols’ icons first for each airline’s logo.',
    link: { label: 'Website', to: 'https://fly-log.netlify.app/' },
    source: 'https://github.com/FedericoTartarini/fly-log',
  },
  {
    id: 'flyprint',
    featured: true,
    name: 'flyprint',
    author: { name: 'billpwchan', to: 'https://github.com/billpwchan' },
    icon: 'solar:globe-linear',
    description:
      'Every flight you’ve taken on one photographed globe, from screenshots, e-tickets or a Flighty export, showing airlines with Soaring Symbols’ marks first.',
    link: { label: 'Website', to: 'https://flyprint.billpwchan.art/' },
    source: 'https://github.com/billpwchan/flyprint',
  },
  {
    id: 'iobroker-jetframe',
    name: 'ioBroker.jetframe',
    author: { name: 'backfisch88', to: 'https://github.com/backfisch88' },
    icon: 'solar:smart-home-linear',
    description:
      'An ioBroker adapter showing the flights over your home live, with the airline’s Soaring Symbols logo on the tail and fuselage when you turn it on.',
    source: 'https://github.com/backfisch88/ioBroker.jetframe',
  },
  {
    id: 'keepraw-fly',
    name: 'Keepraw Fly',
    author: { name: 'keepraw', to: 'https://github.com/keepraw' },
    icon: 'solar:passport-linear',
    description:
      'An open-source, local-first flight logbook and passport, bundling the airline icons from the soaring-symbols package.',
    link: { label: 'Demo', to: 'https://fly.keepraw.com' },
    source: 'https://github.com/keepraw/Keepraw-Fly',
  },
  {
    id: 'myblackbox',
    name: 'MyBlackBox',
    author: { name: 'mrmagic2020', to: 'https://github.com/mrmagic2020' },
    icon: 'solar:i-phone-linear',
    description:
      'An offline iPhone flight log that stamps each phase of flight from the Lock Screen, bundling Soaring Symbols’ marks for its airlines and alliances.',
    link: { label: 'Website', to: 'https://myblackbox.magicworks.app' },
  },
  {
    id: 'over-head',
    name: 'Over-Head',
    author: { name: 'EgyptianEyes', to: 'https://github.com/EgyptianEyes' },
    icon: 'solar:radar-2-linear',
    description:
      'A live ADS-B tracker with route maps, radar and aircraft photos for desktop, phone and wall displays, naming each operator by its Soaring Symbols wordmark.',
    link: { label: 'Website', to: 'https://over-head.uk' },
    source: 'https://github.com/EgyptianEyes/Over-Head',
  },
  {
    id: 'sky-above',
    name: 'Sky Above',
    author: {
      name: 'christianjbrown',
      to: 'https://github.com/christianjbrown',
    },
    icon: 'solar:tv-linear',
    description:
      'Shows and announces the planes flying over your home on a TV or smart display, from a Raspberry Pi, with most of its airline logos from Soaring Symbols.',
    source: 'https://github.com/christianjbrown/sky-above',
  },
  {
    id: 'stratus',
    name: 'Stratus',
    author: { name: 'wiktor-jurek', to: 'https://github.com/wiktor-jurek' },
    icon: 'solar:clouds-linear',
    description:
      'A flight logbook for pilots to record their flights and routes, using Soaring Symbols’ airline marks since the package’s first alphas.',
    link: { label: 'Website', to: 'https://stratuscribe.com' },
  },
  {
    id: 't100',
    name: 'T100',
    author: { name: 'blech', to: 'https://github.com/blech' },
    icon: 'solar:chart-2-linear',
    description:
      'US air traffic from 1990 on, from the T100 flight segment data, browsable in Datasette with each carrier shown by its mark.',
    link: { label: 'Website', to: 'https://t100.husk.org/' },
    source: 'https://github.com/blech/t100-datasette',
  },
  {
    id: 'travelmo',
    name: 'travelmo',
    author: { name: 'mikelward', to: 'https://github.com/mikelward' },
    icon: 'solar:suitcase-linear',
    description:
      'A trip planner that turns booking emails into trips, for the web and Android, showing each flight’s airline by its icon.',
    link: { label: 'Website', to: 'https://travelmo.app' },
  },
  {
    id: 'travstats',
    featured: true,
    name: 'TravStats',
    author: { name: 'Abrechen2', to: 'https://github.com/Abrechen2' },
    icon: 'solar:notebook-linear',
    description:
      'A self-hosted travel logbook that bundles the airline logos, so an instance shows them with no API key and no outside request.',
    link: { label: 'Website', to: 'https://travstats.de' },
    source: 'https://github.com/Abrechen2/TravStats',
  },
  {
    id: 'wingbits',
    featured: true,
    name: 'Wingbits',
    icon: 'solar:radar-linear',
    description:
      'A flight tracking network that sells live and historical flight data, with many of its airline marks from Soaring Symbols.',
    link: { label: 'Website', to: 'https://wingbits.com' },
  },
  {
    id: 'xingji',
    name: 'Xingji (行迹)',
    author: { name: 'cagfriend', to: 'https://github.com/cagfriend' },
    icon: 'solar:map-point-wave-linear',
    description:
      'A local flight log for Android with offline route maps and statistics, bundling the airline marks in the app.',
    link: {
      label: 'Download',
      to: 'https://github.com/cagfriend/xingji/releases/latest',
    },
    source: 'https://github.com/cagfriend/xingji',
  },
]
