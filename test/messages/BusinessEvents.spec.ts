import { describe, it, expect } from '@jest/globals'
import { IN_MESSAGES, OUT_MESSAGES } from '../../src/messages/Messages'
import type { ArticleIdentifier } from '../../src'

describe('business event contracts', () => {
  it('accepts GTIN, manufacturer and supplier article identifiers', () => {
    const articles: ArticleIdentifier[] = [
      { gtin: '04012345678901' },
      { manufacturerArticleNumber: 'M-1' },
      { supplierArticleNumber: 'S-1' },
      {
        gtin: '04012345678901',
        manufacturerArticleNumber: 'M-1',
        supplierArticleNumber: 'S-1',
      },
    ]
    // @ts-expect-error At least one article identifier is required.
    const empty: ArticleIdentifier = {}
    expect(
      IN_MESSAGES.InMessageRequestArticleInfo.create({ articles }).payload
        .articles
    ).toEqual(articles)
  })

  it('echoes article identifiers with the revised info or a null fallback', () => {
    const article = { supplierArticleNumber: 'S-1' }
    const priceScales = [
      {
        fromQuantity: 1,
        unitPrice: '38.50',
        allowancesAndCharges: [
          {
            reasonText: 'Summer-Rebate',
            type: 'percentage' as const,
            value: '5',
          },
        ],
        effectiveUnitPrice: '36.58',
      },
    ]
    const info = {
      hostShopArticleNumber: 'HOST-1',
      availableStock: true,
      taxCategory: 'AA',
      priceScales,
      images: ['https://shop.example/image.png'],
      downloads: ['https://shop.example/manual.pdf'],
    }
    expect(
      OUT_MESSAGES.OutMessageArticleInfo.create({ article, info })
    ).toEqual({ type: 'article-info', payload: { article, info } })
    expect(
      OUT_MESSAGES.OutMessageArticleInfo.create({ article, info: null }).payload
        .info
    ).toBeNull()
  })

  it('correlates layout price responses and permits different response service fields', () => {
    const priceScales = [
      {
        fromQuantity: 1,
        unitPrice: '50.00',
        allowancesAndCharges: [],
        effectiveUnitPrice: '50.00',
      },
    ]
    const request = IN_MESSAGES.InMessageRequestLayoutPrices.create({
      requestId: 'req-1',
      layout: { priceScales, taxCategory: 'S' },
      tecsafeServices: [
        {
          serviceId: 'programming',
          serviceTitle: { de: 'Programmierung' },
          serviceCategory: 'programming',
          unitPrice: '10.00',
          allowancesAndCharges: [],
          effectiveUnitPrice: '10.00',
          isMandatory: true,
          taxCategory: 'S',
        },
      ],
    })
    const response = OUT_MESSAGES.OutMessageLayoutPrices.create({
      requestId: request.payload.requestId,
      layout: { priceScales },
      tecsafeServices: [
        {
          serviceId: 'programming',
          unitPrice: '10.00',
          allowancesAndCharges: [],
          effectiveUnitPrice: '10.00',
        },
      ],
    })
    expect(request.type).toBe('request-layout-prices')
    expect(response.type).toBe('layout-prices')
    expect(response.payload.requestId).toBe('req-1')
    expect(JSON.parse(JSON.stringify(response))).toEqual(response)
  })

  it('provides a punchout preset with every position type linked to its layout', () => {
    const { positions } = IN_MESSAGES.InMessageCartPunchout.preset()!
    const [layout, ...children] = positions
    expect(positions.map((position) => position.type)).toEqual([
      'layout',
      'service',
      'charge',
      'shopArticle',
    ])
    expect(layout).toMatchObject({
      parentPositionId: null,
      itemID: layout.positionId,
      quantity: { total: '2', unitOfMeasure: 'PCE' },
      recommendedRetailUnitPrice: '50.00',
      taxCategory: 'S',
    })
    for (const child of children) {
      expect(child.parentPositionId).toBe(layout.positionId)
    }
  })

  it('answers every punchout position with its own result', () => {
    const { positions } = IN_MESSAGES.InMessageCartPunchout.preset()!
    const result = OUT_MESSAGES.OutMessageCartPunchoutResult.create({
      positions: positions.map(({ positionId, type }) => ({
        positionId,
        success: type !== 'shopArticle',
      })),
    })
    expect(result.type).toBe('cart-punchout-result')
    expect(result.payload.positions[3]).toEqual({
      positionId: positions[3].positionId,
      success: false,
    })
    expect(
      OUT_MESSAGES.OutMessageCartPunchoutResult.preset()!.positions.map(
        ({ positionId }) => positionId
      )
    ).toEqual(positions.map(({ positionId }) => positionId))
    expect(JSON.parse(JSON.stringify(result))).toEqual(result)
  })
})
