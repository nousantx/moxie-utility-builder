# Utility Builder

A quick way to build utilities for `@tenoxui/plugin-moxie`.

## Usage Example

```javascript
import { TenoxUI } from '@tenoxui/core'
import { Moxie } from '@tenoxui/plugin-moxie'
import { is } from 'cssrxp'

const init = new UtilityBuilder()

const ui = new TenoxUI({
  utilities: {
    moxie: {
      m: init
        .property('margin') // set default property
        .validate('number', [/auto/]) // value validation
        .map({ '5xl': '100rem' }) // value map table
        .when(is.number, (value) => value * 0.25 + 'rem') // value transformer
        .build(), // build utility

      // multiple css properties
      bg: init
        .property('background') // default property
        .when((value) => value === 'linear', { property: 'backgroundImage' })
        .when((value) => /repeat/, { property: 'backgroundRepeat' })
        .build()
    }
  },
  plugins: [Moxie()]
})
```

## License

MIT © NOuSantx 2025
