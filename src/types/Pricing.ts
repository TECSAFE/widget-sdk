/** A discount or surcharge applied to a unit price. Monetary values are decimal strings. */
export type AllowanceOrCharge = {
  reasonText: string
  type: 'percentage'
  value: string
}

/** Pricing before and after allowances and charges, in the session's price mode and currency. */
export type UnitPricing = {
  unitPrice: string
  allowancesAndCharges: AllowanceOrCharge[]
  effectiveUnitPrice: string
}

/** A unit price applicable from the specified quantity onward. */
export type PriceScale = UnitPricing & {
  fromQuantity: number
}

/** Tax category code configured in the session, including shop-specific categories. */
export type TaxCategory = string

/** Percent, e.g. -2; a negative value is a discount. */
export type RetailAllowanceOrCharge = {
  reason: string
  type: 'percentage'
  value: number
}

/** Prices are numbers with at most 2 decimal places. */
export type RetailPriceScale = {
  retailUnitPrice: number
  allowancesAndCharges: RetailAllowanceOrCharge[]
  effectiveRetailUnitPrice: number
  fromQuantity: number
}

export type Tax = {
  category: TaxCategory
  /** Rate in percent, e.g. 19. */
  value: number
}

/** Text keyed by language tag from the session configuration. */
export type LocalizedText = Record<string, string>
