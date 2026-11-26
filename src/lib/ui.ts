// Shared Tailwind class strings. Components import these instead of repeating long class lists.
// Tailwind scans this file, so every class here ends up in the CSS. Keep each class written out in full
// (no string building like `bg-${color}`), or Tailwind will not see it.

type Variant = 'primary' | 'dark' | 'ghost' | 'ghostDark' | 'dock';
type Size = 'sm' | 'md' | 'lg';

const BTN_BASE =
  'inline-flex items-center justify-center gap-2.5 rounded-md border font-semibold leading-none tracking-[-0.005em] whitespace-nowrap no-underline transition-colors duration-200 [&_svg]:shrink-0 disabled:cursor-progress';

const BTN_VARIANT: Record<Variant, string> = {
  primary: 'border-transparent bg-volt text-ink hover:bg-volt-2',
  dark: 'border-transparent bg-ink text-white hover:bg-ink-3',
  ghost: 'border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-white',
  ghostDark: 'border-white/25 bg-transparent text-white hover:border-white hover:bg-white hover:text-ink',
  dock: 'border-white/20 bg-white/10 text-white hover:bg-white/15',
};

const BTN_SIZE: Record<Size, string> = {
  sm: 'min-h-10 px-4 py-2.5 text-[13px]',
  md: 'min-h-11 px-5.5 py-3.5 text-[15px]',
  lg: 'min-h-13 px-7 py-4 text-base',
};

/** Button classes for <a> or <button>. */
export const btn = (variant: Variant = 'primary', size: Size = 'md', extra = '') =>
  [BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], extra].filter(Boolean).join(' ');

/** Headings, body copy, and section spacing. */
export const ui = {
  section: 'py-[clamp(56px,7vw,112px)]',
  h1: 'font-extrabold tracking-[-0.042em] leading-[1.04] text-balance text-[clamp(38px,4.8vw,64px)]',
  h2: 'font-extrabold tracking-[-0.04em] leading-[1.04] text-balance text-[clamp(30px,4.2vw,56px)]',
  h3: 'font-extrabold tracking-[-0.03em] leading-[1.12] text-balance text-[clamp(22px,2vw,28px)]',
  lead: 'text-[clamp(16px,1.3vw,19px)] leading-[1.55] text-pretty text-mute-2',
  leadDark: 'text-[clamp(16px,1.3vw,19px)] leading-[1.55] text-pretty text-white/75',
  eyebrow: 'eyebrow flex items-center gap-3 text-mute-2',
  eyebrowDark: 'eyebrow flex items-center gap-3 text-white/65',
  idx: 'text-ink',
  idxDark: 'text-volt',
  textLink:
    'font-semibold underline decoration-1 underline-offset-4 transition-colors hover:text-sky-ink',
  /** Two-column "heading left, intro right" block at the top of a section. */
  sectionHead:
    'grid items-end gap-x-[clamp(40px,6vw,80px)] gap-y-6 mb-[clamp(36px,5vw,64px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]',
  /** A list of linked rows: number, title, and a short description. */
  rowList: 'list-none border-t border-ink/25',
  row: 'border-b border-ink/10',
  rowLink:
    'group grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 gap-y-1 py-5 no-underline md:grid-cols-[40px_minmax(0,1fr)_auto]',
  rowIdx: 'eyebrow row-span-2 pt-1.5 text-mute',
  rowTitle:
    'col-start-2 text-[20px] font-bold leading-tight tracking-[-0.02em] underline decoration-transparent decoration-1 underline-offset-4 transition-colors group-hover:decoration-current',
  rowDesc: 'col-start-2 text-mute-2',
  rowGo: 'eyebrow col-start-3 row-span-2 row-start-1 hidden self-center pl-4 whitespace-nowrap text-mute group-hover:text-sky-ink md:block',
  /** Long-form text (guides, Privacy, Terms). Styles the plain h2, p, ul, and a tags inside it. */
  prose:
    'max-w-[68ch] [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-3 [&_a:hover]:text-sky-ink [&_h2]:mt-11 [&_h2]:mb-3 [&_h2]:text-[clamp(22px,2vw,26px)] [&_h2]:leading-[1.2] [&_h2]:font-extrabold [&_h2]:tracking-[-0.025em] [&_h2:first-child]:mt-0 [&_p]:text-[17px] [&_p]:leading-[1.6] [&_p]:text-ink/85 [&_li]:text-[17px] [&_li]:leading-[1.6] [&_li]:text-ink/85 [&_p+p]:mt-3.5 [&_ul+p]:mt-3.5 [&_ul]:mt-3 [&_ul]:ml-5 [&_ul]:list-disc [&_li+li]:mt-1.5',
  /** Compact single-line rows used in sidebars and detail sections. */
  compactList: 'mt-3.5 list-none border-t border-ink/25',
  compactRow: 'grid grid-cols-[40px_minmax(0,1fr)] gap-x-3 border-b border-ink/10 py-3.5',
  compactText: 'text-[17px] font-semibold',
};
