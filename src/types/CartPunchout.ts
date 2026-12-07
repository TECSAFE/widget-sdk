import { LocalizedText, TaxCategory } from './Pricing'

export type CartPunchoutQuantity = {
  /** Decimal string; a whole number for PCE. */
  total: string
  /** UN/ECE Recommendation 20 code, e.g. PCE. */
  unitOfMeasure: string
}

export type CartPunchoutMeta = {
  material?: {
    quality: string
    depthInMm: string
    widthInMm: string
    heightInMm: string
    layerColors: { hexColor: string; name: LocalizedText }[]
  }
  thumbnailURL?: string
  imageURL?: string
  itemCount?: Record<string, number>
  [key: string]: unknown
}

export type CartPunchoutDescription = {
  title: LocalizedText
  customerTitle?: LocalizedText
  description?: Record<string, string | null>
}

/**
 * IDs: a layout's itemID and positionId are the layout UUID; a service's itemID is its
 * service key (programming, laser, gripPlacement, plan or scan), a charge's is charge, each with
 * positionId `<itemID>-<layoutUUID>`.
 */
export type CartPunchoutTecsafePosition = {
  positionId: string
  /** Null for the layout. */
  parentPositionId: string | null
  type: 'layout' | 'service' | 'charge'
  itemID: string
  description: CartPunchoutDescription
  quantity: CartPunchoutQuantity
  /** Decimal string. */
  recommendedRetailUnitPrice: string
  taxCategory: TaxCategory
  meta?: CartPunchoutMeta
}

/** Priced by the host shop. */
export type CartPunchoutShopArticlePosition = {
  positionId: string
  /** Null for a standalone article. */
  parentPositionId: string | null
  type: 'shopArticle'
  shopArticleNumber: string
  quantity: CartPunchoutQuantity
  description?: never
}

export type CartPunchoutPosition =
  | CartPunchoutTecsafePosition
  | CartPunchoutShopArticlePosition

export type CartPunchoutRequest = {
  positions: CartPunchoutPosition[]
}

export type CartPunchoutPositionResult = {
  positionId: string
  success: boolean
}

/** One entry per requested position, echoing its positionId. */
export type CartPunchoutResult = {
  positions: CartPunchoutPositionResult[]
}
