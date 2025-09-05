import { is } from 'cssrxp'

function processFraction(value) {
  const [first, second] = value.split('/')
  return ((first / second) * 100).toFixed(2).replace('.00', '') + '%'
}

export class UtilityBuilder {
  constructor() {
    this.reset()
  }

  reset() {
    this.config = {
      rules: null,
      property: null,
      validations: [],
      allowEmpty: false,
      allowArbitrary: true,
      transforms: [], // Array to support multiple transformers
      conditions: [], // Conditional logic
      aliases: {}, // Value aliases
      fallbacks: [] // Fallback values
    }
  }

  /**
   * Add initial CSS properties of variables
   */
  property(property) {
    this.config.property = property
    return this
  }

  /**
   * Allow empty values for this utility
   */
  allowEmpty() {
    this.config.allowEmpty = true
    return this
  }

  /**
   * Disable arbitrary values (e.g., [10px], [red])
   */
  noArbitrary() {
    this.config.allowArbitrary = false
    return this
  }

  /**
   * Add validation rules
   */
  validate(...rules) {
    this.config.validations = [...(this.config.validations || []), ...rules]
    return this
  }

  /**
   * Add number to spacing transformation (number * multiplier + unit)
   */
  spacing(multiplier = 0.25, unit = 'rem', order = 0) {
    this.config.transforms.push({
      type: 'spacing',
      multiplier,
      unit,
      order: order || this.config.transforms.length
    })
    return this
  }

  /**
   * Add number to fraction transformation (firstNumber * secondNumber * 100 + %)
   */
  fraction(order = 0) {
    this.config.transforms.push({
      type: 'fraction',
      order: order || this.config.transforms.length
    })
    return this
  }

  /**
   * Add custom transformation
   */
  transform(customTransform, order = 0) {
    this.config.transforms.push({
      type: 'custom',
      customTransform,
      order: order || this.config.transforms.length
    })
    return this
  }

  /**
   * Add lookup table or value mappping transformation
   */
  map(table, order = 0) {
    this.config.transforms.push({
      type: 'map',
      table,
      order: order || this.config.transforms.length
    })
    return this
  }

  /**
   * Add custom validator function
   */
  customValidate(validator) {
    this.config.customValidator = validator
    return this
  }

  /**
   * Set default value when no value is provided
   */
  default(value) {
    this.config.allowEmpty = true
    this.config.defaultValue = value
    return this
  }

  /**
   * Add value aliases (shortcuts)
   */
  alias(aliasMap) {
    this.config.aliases = { ...this.config.aliases, ...aliasMap }
    return this
  }

  /**
   * Add conditional logic
   */
  when(condition, thenConfig) {
    this.config.conditions.push({ condition, config: thenConfig })
    return this
  }

  /**
   * Add fallback values
   */
  fallback(...values) {
    this.config.fallbacks = [...this.config.fallbacks, ...values]
    return this
  }

  /**
   * Build the utility function compatible with your processor
   */
  build() {
    const currentConfig = this.config
    this.reset()
    return (context) => {
      const { className, value, raw, key } = context
      const isArbitrary =
        raw &&
        ((raw[3] && raw[3].startsWith('[') && raw[3].endsWith(']')) ||
          (raw[3] && raw[3].startsWith('(') && raw[3].endsWith(')')))

      let processedValue = value

      // Handle aliases first (before arbitrary check)
      if (!isArbitrary && processedValue && currentConfig.aliases[processedValue]) {
        processedValue = currentConfig.aliases[processedValue]
      }

      // Handle empty values
      if (!processedValue || processedValue === '') {
        if (currentConfig.allowEmpty) {
          if (!currentConfig.defaultValue)
            return {
              reason: `Utility '${className}' doesn't have default value`
            }
          processedValue = currentConfig.defaultValue
        } else if (!currentConfig.allowEmpty) {
          return {
            reason: `Utility '${className}' must have a value`
          }
        }
      }

      // Handle arbitrary values
      if (isArbitrary && !currentConfig.allowArbitrary) {
        return {
          reason: `Utility '${className}' doesn't allow arbitrary value`
        }
      }

      // Skip validation for arbitrary values
      if (!isArbitrary && processedValue) {
        // Run built-in validations
        if (currentConfig.validations && currentConfig.validations.length > 0) {
          const isValid = currentConfig.validations.some((rule) => {
            if (Array.isArray(rule)) {
              return rule.some((x) => {
                if (x instanceof RegExp) return x.test(processedValue)
                if (typeof x === 'string') return x === processedValue
              })
            }
            if (rule instanceof RegExp) {
              return rule.test(processedValue)
            }
            if (typeof rule === 'string') {
              switch (rule) {
                case 'length':
                  return is.length.test(processedValue)
                case 'number':
                  return is.number.test(processedValue)
                case 'color':
                  return is.color.test(processedValue)
                case 'angle':
                  return is.angle.test(processedValue)
                case 'ratio':
                  return is.ratio.test(processedValue)
                case 'percentage':
                  return is.percentage.test(processedValue)
                case 'any':
                  return true
                default:
                  return false
              }
            }
          })

          // Check if value exists in any map table
          const isValidInMapTable = currentConfig.transforms.some((transform) => {
            if (transform.type === 'map' && transform.table) {
              return processedValue in transform.table
            }
            return false
          })

          // Value is valid if it passes validation rules OR exists in map table
          if (!isValid && !isValidInMapTable)
            return {
              reason: `Value '${processedValue}' isn't a valid value`
            }
        }

        // Run custom validator
        if (
          currentConfig.customValidator &&
          !currentConfig.customValidator(processedValue, context)
        ) {
          return {
            reason: `Value '${processedValue}' isn't a valid value`
          }
        }
      }

      const _applyTransforms = (value, context) => {
        if (!currentConfig.transforms.length) {
          return value
        }

        // Sort transforms by order
        const sortedTransforms = [...currentConfig.transforms].sort((a, b) => a.order - b.order)

        return sortedTransforms.reduce((currentValue, transform) => {
          if (currentValue === null || currentValue === undefined) {
            return currentValue
          }

          switch (transform.type) {
            case 'spacing':
              if (is.number.test(currentValue)) {
                return Number(currentValue) * transform.multiplier + transform.unit
              }
              break

            case 'fraction':
              if (is.ratio.test(currentValue)) {
                return processFraction(currentValue)
              }
              break

            case 'map':
              return transform.table[currentValue] || currentValue
              break

            case 'custom':
              if (transform.customTransform) {
                return transform.customTransform(currentValue, context)
              }
              break
          }

          return currentValue
        }, value)
      }

      // Apply all transformations
      let finalValue = _applyTransforms(processedValue, context)

      // Apply conditional logic
      if (currentConfig.conditions.length > 0) {
        for (const { condition, config } of currentConfig.conditions) {
          if (
            condition ||
            (typeof condition === 'function' && condition(finalValue, processedValue, context)) ||
            (condition instanceof RegExp && condition.test(finalValue)) ||
            (Array.isArray(condition) &&
              condition.some((x) => {
                if (x instanceof RegExp) return x.test(processedValue)
                if (typeof x === 'string') return x === processedValue
              }))
          ) {
            console.log(condition, config)
            const createReturn = (result) => {
              if (typeof result === 'object') {
                if (result.rules) {
                  currentConfig.rules = result.rules
                }
                if (result.className) {
                  currentConfig.className = result.className
                }
                if (result.property) {
                  currentConfig.property = result.property
                }
                if (result.value) {
                  finalValue = result.value
                }
              } else {
                finalValue = result
              }
            }

            if (typeof config === 'function') {
              createReturn(config(finalValue, context))
            }
            if (config.transform) {
              createReturn(config.transform(finalValue, context))
            }
            if (config.className) {
              currentConfig.className = config.className
            }
            if (config.rules) {
              currentConfig.rules = config.rules
            }
            if (config.property) {
              currentConfig.property = config.property
            }
            if (config.value) {
              finalValue = config.value
            }
          }
        }
      }

      if (!finalValue && currentConfig.fallbacks.length > 0) {
        // Handle fallbacks
        finalValue = currentConfig.fallbacks[0]
      }

      // Handle key-based properties (for complex utilities)
      if (typeof currentConfig.property === 'object' && !Array.isArray(currentConfig.property)) {
        if (key) {
          const keyProperty = currentConfig.property[key]
          if (keyProperty) {
            return {
              property: keyProperty,
              value: finalValue,
              className: currentConfig.className || className,
              isImportant: false
            }
          }
        }
      }

      // Return CSS rule in framework-compatible format
      if (Array.isArray(currentConfig.property)) {
        // Multiple properties
        const rules = currentConfig.property.map((prop) => ({
          property: prop,
          value: finalValue
        }))

        return {
          rules,
          className: currentConfig.className || className,
          isImportant: false
        }
      }

      const data = {
        rules: currentConfig.rules,
        property: currentConfig.property,
        value: finalValue,
        className: currentConfig.className || className,
        isImportant: false
      }

      return data
    }
  }
}
