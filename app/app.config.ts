export default defineAppConfig({
  ui: {
    // A code block's icon by its file name in the docs (content/docs), from
    // the icon sets the site already ships rather than vscode-icons, or by
    // the tool a tab is for (a package manager, or the MCP server's set-up,
    // as on its ecosystem card)
    prose: {
      codeIcon: {
        json: 'simple-icons:json',
        npm: 'simple-icons:npm',
        yarn: 'simple-icons:yarn',
        pnpm: 'simple-icons:pnpm',
        bun: 'simple-icons:bun',
        'claude code': 'simple-icons:claude',
        codex: 'simple-icons:openai',
        'vs code': 'simple-icons:visualstudiocode',
        cursor: 'simple-icons:cursor',
        antigravity: 'thesvg:antigravity-google',
      },
    },
    colors: {
      primary: 'signal',
      secondary: 'indigo',
      success: 'emerald',
      info: 'teal',
      warning: 'amber',
      error: 'rose',
      neutral: 'slate',
    },
    icons: {
      arrowDown: 'solar:arrow-down-linear',
      arrowLeft: 'solar:arrow-left-linear',
      arrowRight: 'solar:arrow-right-linear',
      arrowUp: 'solar:arrow-up-linear',
      check: 'solar:check-linear',
      chevronDoubleLeft: 'solar:double-alt-arrow-left-linear',
      chevronDoubleRight: 'solar:double-alt-arrow-right-linear',
      chevronDown: 'solar:alt-arrow-down-linear',
      chevronLeft: 'solar:alt-arrow-left-linear',
      chevronRight: 'solar:alt-arrow-right-linear',
      chevronUp: 'solar:alt-arrow-up-linear',
      close: 'solar:close-linear',
      external: 'solar:arrow-right-up-linear',
      search: 'solar:magnifier-linear',
      system: 'solar:monitor-linear',
      light: 'solar:sun-2-linear',
      dark: 'solar:moon-linear',
      ellipsis: 'solar:menu-dots-linear',
      file: 'solar:file-linear',
      folder: 'solar:folder-linear',
      folderOpen: 'solar:folder-open-linear',
      loading: 'solar:refresh-linear',
      minus: 'solar:minus-linear',
      plus: 'solar:add-linear',
      upload: 'solar:upload-minimalistic-linear',
      caution: 'solar:danger-circle-linear',
      copy: 'solar:copy-linear',
      copyCheck: 'solar:check-read-linear',
      error: 'solar:close-circle-linear',
      eye: 'solar:eye-linear',
      eyeOff: 'solar:eye-closed-linear',
      hash: 'solar:hashtag-linear',
      info: 'solar:info-circle-linear',
      menu: 'solar:hamburger-menu-linear',
      panelClose: 'solar:sidebar-minimalistic-linear',
      panelOpen: 'solar:sidebar-minimalistic-linear',
      reload: 'solar:restart-linear',
      stop: 'solar:stop-linear',
      success: 'solar:check-circle-linear',
      tip: 'solar:lightbulb-linear',
      warning: 'solar:danger-triangle-linear',
      sortNumberAsc: 'solar:sort-from-bottom-to-top-linear',
      sortNumberDesc: 'solar:sort-from-top-to-bottom-linear',
      sortAlphaAsc: 'solar:sort-by-alphabet-linear',
      sortAlphaDesc: 'solar:sort-alphabetically-linear',
      sortManual: 'solar:sort-vertical-linear',
    },
    alert: {
      defaultVariants: {
        variant: 'soft',
      },
    },
    // Overpass sits its capitals high (cap-center in main.css), so the labels
    // set beside an icon or in a box drop to line up, here once for all
    badge: {
      slots: {
        label: 'cap-center',
      },
      defaultVariants: {
        color: 'neutral',
        variant: 'soft',
      },
    },
    button: {
      slots: {
        base: 'cursor-pointer',
        label: 'hidden md:block cap-center',
      },
      // The one solid call to action per view: black lettering on signal
      // yellow in both themes. --ui-primary stays the text's ink on light
      // pages (main.css), so the solid button sets its colors itself
      compoundVariants: [
        {
          color: 'primary',
          variant: 'solid',
          class:
            'bg-signal-500 text-[#18202b] hover:bg-signal-400 active:bg-signal-400 disabled:bg-signal-500 aria-disabled:bg-signal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-text-highlighted)',
        },
      ],
      defaultVariants: {
        color: 'neutral',
        variant: 'soft',
      },
    },
    navigationMenu: {
      slots: {
        linkLabel: 'cap-center',
        childLinkLabel: 'cap-center',
      },
    },
    // The docs sidebar: each page beside its icon, each group beside its
    // chevron
    contentNavigation: {
      slots: {
        linkTitle: 'cap-center',
      },
    },
    dropdownMenu: {
      slots: {
        itemLabel: 'cap-center',
      },
    },
    tabs: {
      slots: {
        label: 'cap-center',
      },
    },
    // The plane on the timeline (FlightPathIndicator) flies out of its
    // track, which moves out with the wider date column from xl. Each
    // entry is printed as a ticket (.printed-ticket in main.css) and clears
    // the sticky header when linked to
    changelogVersions: {
      slots: {
        indicator: 'overflow-visible z-10 xl:start-40',
      },
    },
    changelogVersion: {
      slots: {
        root: 'scroll-mt-24',
        // Wide, but narrower from lg to xl, where the margin beside it
        // only just holds the date column
        container: 'printed-ticket max-w-3xl lg:max-w-2xl xl:max-w-3xl',
        header: 'px-5 pt-4 pb-5 sm:px-6',
        meta: 'flex-wrap gap-x-3 gap-y-2 mb-3',
        // Wider from xl, where the timeline moves out with it
        indicator: '@container xl:w-40',
        // The gate sign (GateDate) whole: not cut off, as it stands taller
        // than the line the date is set in, and not moved by cap-center,
        // which is for lettering, as a sign has its own; moved by a
        // fraction of a pixel, its frame came out thinner on two sides
        date: 'order-first overflow-visible',
      },
    },
    formField: {
      slots: {
        help: 'text-xs',
      },
    },
    modal: {
      slots: {
        content: 'divide-none',
        body: '!pt-0',
        footer: 'justify-end',
      },
    },
    radioGroup: {
      slots: {
        label: 'cap-center',
        fieldset: 'gap-x-4',
        description: 'cap-center text-xs',
      },
    },
    // Every card is printed as a ticket (.printed-card in main.css): its
    // leading and body on the ticket, its footer on the stub, each padded
    // where it is used. One that opens something as a whole, with to or
    // onClick, is ringed on focus of a button laid over it (an overlay for
    // an onClick, as AirlineGridCard's) as UPageCard's own link is
    pageCard: {
      variants: {
        variant: {
          ticket: {
            root: 'printed-card rounded-xl',
            container: 'p-0 sm:p-0',
            leading: 'mb-0',
            footer: 'mt-0',
            description: 'text-muted',
          },
        },
      },
      compoundVariants: [
        {
          variant: 'ticket',
          to: true,
          class: {
            root: 'has-[button:focus-visible]:outline-3',
          },
        },
      ],
      defaultVariants: {
        variant: 'ticket',
      },
    },
    pageColumns: {
      base: 'gap-4',
    },
    // The airline and alliance grids, three cards a row as the ecosystem
    // page's (the airlines take a fourth from xl)
    pageGrid: {
      base: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4',
    },
    pageHeader: {
      slots: {
        root: 'border-none py-0',
        wrapper: 'sm:flex-row sm:items-center sm:justify-between',
        // Page titles; a section heading on a page header sets its own size
        title:
          'cap-center min-w-0 text-4xl sm:text-5xl font-extrabold tracking-tight text-balance',
        description: 'text-lg text-toned',
        links: 'shrink-0',
      },
      variants: {
        title: {
          true: { description: 'mt-3' },
        },
      },
    },
    // Sections sit inside the layout's container, one under another with a
    // rule between them (none above the first, right under the page header),
    // headed on the left like the rest of the site
    pageSection: {
      slots: {
        root: 'border-t border-default first-of-type:border-t-0',
        container: 'px-0 sm:px-0 lg:px-0 sm:py-16 lg:py-24 gap-10 sm:gap-10',
        // A one-column template, so a long line in a feature cannot widen it
        features: 'grid-cols-1',
        title: 'sm:text-3xl lg:text-3xl font-extrabold text-balance',
        description: 'sm:text-base text-toned',
      },
      variants: {
        orientation: {
          vertical: {
            headline: 'justify-start',
            leading: 'justify-start',
            title: 'text-start',
            description: 'text-start text-pretty',
            links: 'justify-start',
          },
          // Text and its companion start level rather than centered
          horizontal: { container: 'lg:items-start' },
        },
        title: {
          true: { description: 'mt-3' },
        },
      },
      compoundVariants: [
        { orientation: 'vertical', title: true, class: { body: 'mt-10' } },
        {
          orientation: 'vertical',
          description: true,
          class: { body: 'mt-10' },
        },
      ],
    },
    // Board-colored tiles, as behind the airline marks; in dark mode the mark
    // takes the signal yellow, like a sign at the gate
    pageFeature: {
      slots: {
        root: 'min-w-0',
        wrapper: 'min-w-0',
        leading: 'size-10 shrink-0 rounded-md bg-board',
        leadingIcon: 'text-flap-ink dark:text-signal-500',
        title: 'font-bold',
        description: 'text-sm text-toned',
      },
      variants: {
        orientation: {
          horizontal: { root: 'gap-4', leading: 'p-0' },
        },
      },
    },
    marquee: {
      slots: {
        root: 'max-w-(--ui-container)',
      },
    },
    select: {
      slots: {
        content: 'min-w-fit',
      },
    },
  },
})
