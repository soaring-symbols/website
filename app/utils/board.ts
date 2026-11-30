// Tabs set on a block of code (bg-code, light gray in light mode and the
// departure board in dark mode): its ink, dimmed until picked, over a line
// in the primary color
export const BOARD_TABS_UI = {
  root: 'gap-0',
  list: 'gap-1 border-code-ink/10 px-2 pt-2 pb-0',
  indicator: 'h-0.5 bg-primary',
  trigger:
    'cursor-pointer font-semibold data-[state=active]:text-code-ink data-[state=inactive]:text-code-ink/55 hover:data-[state=inactive]:not-disabled:text-code-ink focus-visible:outline-2 focus-visible:outline-primary',
  leadingIcon: 'size-4',
  content: 'rounded-none focus-visible:outline-primary',
}
