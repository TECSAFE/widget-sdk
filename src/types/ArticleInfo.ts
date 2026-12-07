import { ArticleIdentifier } from './ArticleIdentifier'
import { RetailPriceScale, Tax } from './Pricing'

export type ArticleInfoRequestArticle = ArticleIdentifier & {
  positionId: string
}

export type ArticleInfoRequest = {
  articles: ArticleInfoRequestArticle[]
}

export type ArticleInfo = {
  positionId: string
  /** Used for cart punchout. */
  shopArticleNumber: string
  pricing: RetailPriceScale[]
  tax: Tax
  /** Omit when stock availability is unknown. */
  availableStock?: boolean
  /** Product detail page URL. */
  pdpURL: string
  downloads?: string[]
  images?: string[]
}

/** Omit positions the shop cannot resolve. */
export type ArticleInfoResponse = {
  articles: ArticleInfo[]
}
