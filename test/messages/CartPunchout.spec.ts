import { describe, it, expect } from '@jest/globals'
import { IN_MESSAGES } from '../../src/messages/Messages'
import type {
  CartPunchoutPosition,
  CartPunchoutRequest,
  CartPunchoutResult,
} from '../../src'

const quantity = { total: 1, unitOfMeasure: 'PCE' }

describe('cart punchout contract', () => {
  it('separates TECSAFE positions from shop articles by type', () => {
    function label(position: CartPunchoutPosition): string {
      if (position.type === 'shopArticle') return position.shopArticleNumber
      return `${position.itemID}: ${position.recommendedRetailUnitPrice}`
    }
    const { positions } = IN_MESSAGES.InMessageCartPunchout.preset()!
    expect(positions.map(label)).toEqual([
      `${positions[0].positionId}: 50`,
      'laser: 0.5',
      'charge: 2',
      'Shop-4711',
    ])
  })

  it('reads descriptions without narrowing; shop articles have none', () => {
    const { positions } = IN_MESSAGES.InMessageCartPunchout.preset()!
    expect(
      positions.map((position) => position.description?.title.en ?? null)
    ).toEqual(['Foam inlay', 'Laser engraving', 'Surcharge', null])
  })

  it('rejects removed and mistyped fields and requires per-position results', () => {
    const service = {
      positionId: 'laser-layout',
      parentPositionId: 'layout',
      type: 'service' as const,
      itemID: 'laser',
      description: { title: { en: 'Laser engraving' } },
      quantity,
      recommendedRetailUnitPrice: 0.5,
      taxCategory: 'S',
    }
    // @ts-expect-error tecsafeTotal was removed.
    const withTotal: CartPunchoutRequest = { positions: [], tecsafeTotal: 0 }
    const stringPrice = { ...service, recommendedRetailUnitPrice: '0.50' }
    // @ts-expect-error Prices are numbers.
    const priceAsString: CartPunchoutPosition = stringPrice
    const stringQuantity = {
      ...service,
      quantity: { total: '1', unitOfMeasure: 'PCE' },
    }
    // @ts-expect-error Quantities are numbers.
    const quantityAsString: CartPunchoutPosition = stringQuantity
    const articleWithPrice: CartPunchoutPosition = {
      positionId: 'article',
      parentPositionId: 'layout',
      type: 'shopArticle',
      shopArticleNumber: 'Shop-4711',
      quantity,
      // @ts-expect-error Shop articles carry no price.
      recommendedRetailUnitPrice: 1,
    }
    // @ts-expect-error Shop articles carry no description.
    const articleWithDescription: CartPunchoutPosition = {
      positionId: 'article',
      parentPositionId: 'layout',
      type: 'shopArticle',
      shopArticleNumber: 'Shop-4711',
      quantity,
      description: { title: { en: 'Article' } },
    }
    const result: CartPunchoutResult = {
      positions: [{ positionId: 'article', success: false }],
    }
    // @ts-expect-error No overall flag.
    const overall: CartPunchoutResult = { success: true }
    const withOverall: CartPunchoutResult = {
      positions: [],
      // @ts-expect-error No overall flag.
      success: true,
    }
    // @ts-expect-error positionId is required.
    const withoutId: CartPunchoutResult = { positions: [{ success: true }] }
    const withoutSuccess: CartPunchoutResult = {
      // @ts-expect-error success is required.
      positions: [{ positionId: 'article' }],
    }
    expect(result.positions[0].success).toBe(false)
    expect(
      IN_MESSAGES.InMessageCartPunchout.create({ positions: [service] }).payload
    ).toEqual({ positions: [service] })
  })
})
