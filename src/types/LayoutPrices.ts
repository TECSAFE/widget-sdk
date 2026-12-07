import { RetailPriceScale, Tax, TaxCategory } from './Pricing'

export type LayoutPricesPositionType = 'layout' | 'service' | 'charge'

export type RecommendedRetailPriceScale = {
  /** Net EUR, at most 2 decimal places. */
  recommendedRetailUnitPrice: number
  fromQuantity: number
}

/**
 * IDs as in the cart punchout: a layout's itemID and positionId are the layout UUID; a
 * service's itemID is its service key (e.g. laser), a charge's is charge, each with positionId
 * `<itemID>-<layoutUUID>`.
 */
export type LayoutPricesRequestPosition = {
  positionId: string
  /** Null for the layout. */
  parentPositionId: string | null
  type: LayoutPricesPositionType
  itemID: string
  pricing: RecommendedRetailPriceScale[]
  taxCategory: TaxCategory
}

export type LayoutPricesRequest = {
  requestId: string
  positions: LayoutPricesRequestPosition[]
}

export type LayoutPricesResponsePosition = {
  positionId: string
  pricing: RetailPriceScale[]
  tax: Tax
}

/** Prices in the session's currency and price mode; echo requestId and every positionId. */
export type LayoutPricesSuccessResponse = {
  requestId: string
  /** Omitted by existing integrations; both absence and true indicate success. */
  success?: true
  error?: never
  positions: LayoutPricesResponsePosition[]
}

/** Pricing could not be calculated. Echo requestId and omit all price data. */
export type LayoutPricesFailureResponse = {
  requestId: string
  success: false
  /** Optional human-readable failure message suitable for the customer. */
  error?: string
  positions?: never
}

/** Check success === false before reading positions. */
export type LayoutPricesResponse =
  | LayoutPricesSuccessResponse
  | LayoutPricesFailureResponse
