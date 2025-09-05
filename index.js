import { TenoxUI } from '@tenoxui/core'
import { Moxie, transform } from '@tenoxui/plugin-moxie'
import { is, has } from 'cssrxp'
import { UtilityBuilder } from './UtilityBuilder.js'

const init = new UtilityBuilder()
const position = (prop) =>
  init
    .property(prop)
    .validate('number', 'length', 'ratio', ['full', 'px', 'auto'])
    .fraction()
    .spacing()
    .build()

const moxie = {
  /* layout */
  aspect: init
    .property('aspect-ratio')
    .validate('ratio')
    .map({ square: '1 / 1', video: '16 / 9', auto: 'auto' })
    .build(),

  columns: init
    .property('columns')
    .validate('number', 'length', ['auto'])
    .map({
      '3xs': '16rem' /* 256px */,
      '2xs': '18rem' /* 288px */,
      xs: '20rem' /* 320px */,
      sm: '24rem' /* 384px */,
      md: '28rem' /* 448px */,
      lg: '32rem' /* 512px */,
      xl: '36rem' /* 576px */,
      '2xl': '42rem' /* 672px */,
      '3xl': '48rem' /* 768px */,
      '4xl': '56rem' /* 896px */,
      '5xl': '64rem' /* 1024px */,
      '6xl': '72rem' /* 1152px */,
      '7xl': '80rem' /* 1280px */
    })
    .build(),

  'break-after': {
    property: 'breakAfter',
    value: ['auto', 'avoid', 'all', 'avoid-page', 'page', 'left', 'right', 'column']
  },

  'break-before': {
    property: 'breakBefore',
    value: ['auto', 'avoid', 'all', 'avoid-page', 'page', 'left', 'right', 'column']
  },

  'break-inside': {
    property: 'breakInside',
    value: ['auto', 'avoid', 'avoid-page', 'avoid-column']
  },

  'box-decoration': {
    property: 'boxDecorationBreak',
    value: ['clone', 'slice']
  },

  'box-border': { boxSizing: 'border-box' },
  'box-content': { boxSizing: 'content-box' },

  ...[
    'inline',
    'block',
    'inline-block',
    'flow-root',
    'inline-flex',
    'grid',
    'inline-grid',
    'contents',
    'table',
    'table-caption',
    'table-cell',
    'table-column',
    'table-column-group',
    'table-footer-group',
    'table-row-group',
    'table-row',
    'list-item'
  ].reduce((acc, value) => {
    acc[value] = { display: value }
    return acc
  }, {}),
  hidden: { display: 'none' },

  float: init
    .property('float')
    .validate(['right', 'left', 'none', 'start', 'end'])
    .transform((v) => ['start', 'end'].includes(v) && `inline-${v}`)
    .build(),

  clear: init
    .property('clear')
    .validate(['right', 'left', 'none', 'start', 'end', 'both'])
    .transform((v) => ['start', 'end'].includes(v) && `inline-${v}`)
    .build(),

  isolate: { isolation: 'isolate' },
  'isolati-auto': { isolation: 'auto' },

  object: init
    .property('objectContain')
    .when((v) => ['none', 'contain', 'fill', 'cover', 'scale-down'].includes(v), {
      property: 'objectFit'
    })
    .when(
      (v) =>
        [
          'top',
          'left',
          'bottom',
          'right',
          'top-left',
          'top-right',
          'bottom-left',
          'bottom-right',
          'center'
        ].includes(v),
      { property: 'objectPosition' }
    )
    .build(),

  overflow: {
    property: 'overflow',
    value: ['hidden', 'scroll', 'clip', 'visible', 'auto']
  },
  'overflow-x': {
    property: 'overflowX',
    value: ['hidden', 'scroll', 'clip', 'visible', 'auto']
  },
  'overflow-y': {
    property: 'overflowY',
    value: ['hidden', 'scroll', 'clip', 'visible', 'auto']
  },
  overscroll: {
    property: 'overscrollBehavior',
    value: ['auto', 'contain', 'none']
  },
  'overscroll-x': {
    property: 'overscrollBehaviorX',
    value: ['auto', 'contain', 'none']
  },
  'overscroll-y': {
    property: 'overscrollBehaviorY',
    value: ['auto', 'contain', 'none']
  },

  ...['static', 'fixed', 'absolute', 'relative', 'sticky'].reduce((acc, value) => {
    acc[value] = { position: value }
    return acc
  }, {}),

  inset: position('inset'),
  'inset-x': position('insetInline'),
  'inset-y': position('insetBlock'),
  start: position('insetInlineStart'),
  end: position('insetInlineEnd'),
  top: position('top'),
  left: position('left'),
  bottom: position('bottom'),
  right: position('right'),

  visible: { visibility: 'visible' },
  invisible: { visibility: 'hidden' },
  collapse: { visibility: 'collapse' },

  z: init.property('zIndex').validate('number').build(),

  basis: init
    .property('flexBasis')
    .validate('number', 'length', 'ratio', ['full', 'px', 'auto'])
    .spacing()
    .fraction()
    .map({
      '3xs': '16rem' /* 256px */,
      '2xs': '18rem' /* 288px */,
      xs: '20rem' /* 320px */,
      sm: '24rem' /* 384px */,
      md: '28rem' /* 448px */,
      lg: '32rem' /* 512px */,
      xl: '36rem' /* 576px */,
      '2xl': '42rem' /* 672px */,
      '3xl': '48rem' /* 768px */,
      '4xl': '56rem' /* 896px */,
      '5xl': '64rem' /* 1024px */,
      '6xl': '72rem' /* 1152px */,
      '7xl': '80rem' /* 1280px */
    })
    .build(),

  flex: init
    .property('flex')
    .fraction()
    .validate([
      /^row|row-reverse|col|col-reverse$/,
      /^wrap|wrap-reverse|nowrap$/,
      has.number,
      is.ratio,
      'auto',
      'none'
    ])
    .map({ initial: '0 auto' })
    .when(/row|col/, (value) => ({ rules: { flexDirection: value.replace('col', 'column') } }))
    .when(/wrap/, (flexWrap) => ({ rules: { flexWrap } }))
    .when([has.number, 'auto', 'none'], (flex) => ({ rules: { flex } }))
    .build(),

  grow: init.property('flexGrow').validate('number').default('1').build(),

  shrink: init.property('flexShrink').validate('number').default('1').build(),

  order: init
    .property('order')
    .validate('number')
    .map({ first: '-9999', last: '9999', none: '0' })
    .build(),

  'grid-cols': init
    .property('gridTemplateColumns')
    .validate('number', ['none', 'subgrid'])
    .when(is.number, (value) => `repeat(${value}, minmax(0, 1fr))`)
    .build(),

  // other grid almost the same..

  gap: init.property('gap').spacing().build(),
  'gap-y': init.property('row-gap').spacing().build(),
  'gap-x': init.property('column-gap').spacing().build(),

  'space-x': init
    .property('marginInline')
    .spacing()
    .when(true, { className: { suffix: ' > :not(:last-child)' } })
    .build(),

  /* other */
  bg: [/red|blue/, 'background'],
  m: ({ value }) =>
    !value || (!is.number.test(value) && !is.length.test(value))
      ? null
      : value === '777'
        ? 'display: flex'
        : `margin: ${is.number.test(value) ? Number(value) * 0.25 + 'rem' : value}`,
  bg1: init.property('background').build(),
  p2: init
    .property('padding')
    .when((value) => value && value === 'hello', {
      rules: 'display: flex'
    })
    .build(),
  p: init
    .property('padding')
    .customValidate((value) => {
      if (!is.number.test(value) && value !== 'hello') return null
    })
    .when((value) => value && value === 'hello', {
      rules: 'display: flex'
    })
    .when((value) => value && is.number.test(value), {
      transform: (value) => ({
        property: 'padding',
        value: value * 0.25 + 'rem'
      })
    })
    .build()
}

const ui = new TenoxUI({
  utilities: {
    moxie
  },
  variants: {
    hover: '&:hover'
  },
  plugins: [
    Moxie({
      priority: 2,
      values: { tyw: 'var(--tenox)' },
      plugins: [
        {
          name: 'global-value-map',
          processValue({ value }) {
            const values = {
              full: '100%',
              px: '1px',
              min: 'min-content',
              max: 'max-content',
              fit: 'fit-content',
              fr: 'minmax(0, 1fr)',
              vh: '100vh',
              vw: '100vw',
              dvw: '100dvw',
              dvh: '100dvh',
              lvw: '100lvw',
              lvh: '100lvh',
              svw: '100svw',
              svh: '100svh',
              'top-left': 'top left',
              'top-right': 'top right',
              'bottom-left': 'bottom left',
              'bottom-right': 'bottom right',
              'light-dark': 'light dark',
              'only-light': 'only light',
              'only-dark': 'only dark'
            }

            if (values[value]) return values[value]
          }
        }
      ]
    }),
    {
      name: 'transform-moxie-rules',
      priority: 1,
      transform(data) {
        return transform(data)
      }
    }
  ]
})

console.dir(
  ui.process(
    'bg-red m-10 m-10px m-777 hover:bg-blue p2-10px p2-hello bg-yellow p2-10 bg1-red aspect-1/1 aspect-square aspect-[--my-ratio] columns-3 columns-300px columns-auto columns-5xl columns-xl columns break-after-page break-after break-after-avoid-page break-inside-avoid-page block hover:block float-left float-end float-auto float-none object-none object-top object-top-left overflow-hidden top-1/3 top-5 too-4.5 top-1.3 top-40px top-[--45] z-10 z-10px basis-4xl basis-4 basis-2/5 basis-5px flex-row flex-col flex-col-reverse flex-wrap flex-nowrap flex-wrap-reverse flex-1 flex-1/3 flex-[1_1_auto] flex-initial grow grow-3 grow-cx grow-10px order order-first order-none order-4 order--5 grid-cols-4 grid-cols-none grid-cols gap-4 gap-1rem gap-(--tenox) space-x-4 space-x-1rem hover:space-x-3.5'
  ),
  { depth: null }
)
