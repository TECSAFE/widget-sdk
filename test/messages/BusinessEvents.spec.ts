import { describe, it, expect } from '@jest/globals'
import { IN_MESSAGES, OUT_MESSAGES } from '../../src/messages/Messages'
import type {
  ArticleIdentifier,
  ArticleInfo,
  ArticleInfoRequestArticle,
  ArticleInfoResponse,
} from '../../src'

describe('business event contracts', () => {
  it('accepts GTIN, manufacturer and supplier article identifiers per position', () => {
    const articles: ArticleInfoRequestArticle[] = [
      { positionId: 'p1', gtin: '04012345678901' },
      { positionId: 'p2', manufacturerArticleNumber: 'M-1' },
      { positionId: 'p3', supplierArticleNumber: 'S-1' },
      {
        positionId: 'p4',
        gtin: '04012345678901',
        manufacturerArticleNumber: 'M-1',
        supplierArticleNumber: 'S-1',
      },
    ]
    // @ts-expect-error At least one article identifier is required.
    const empty: ArticleIdentifier = {}
    // @ts-expect-error positionId is required.
    const withoutPosition: ArticleInfoRequestArticle = {
      gtin: '04012345678901',
    }
    // @ts-expect-error At least one article identifier is required.
    const positionOnly: ArticleInfoRequestArticle = { positionId: 'p5' }
    expect(
      IN_MESSAGES.InMessageRequestArticleInfo.create({ articles }).payload
        .articles
    ).toEqual(articles)
  })

  it('answers once with the resolved positions and omits unknown ones', () => {
    const info: ArticleInfo = {
      positionId: 'p1',
      shopArticleNumber: 'Shop-1',
      pricing: [
        {
          retailUnitPrice: 12.5,
          allowancesAndCharges: [
            {
              reason: 'individual customer rebate',
              type: 'percentage',
              value: -1.5,
            },
          ],
          effectiveRetailUnitPrice: 12.31,
          fromQuantity: 1,
        },
      ],
      tax: { category: 'S', value: 19 },
      availableStock: true,
      pdpURL: 'https://shop.example/p/shop-1',
      images: ['https://shop.example/image.png'],
      downloads: ['https://shop.example/manual.pdf'],
    }
    expect(
      OUT_MESSAGES.OutMessageArticleInfo.create({ articles: [info] })
    ).toEqual({ type: 'article-info', payload: { articles: [info] } })
    expect(
      OUT_MESSAGES.OutMessageArticleInfo.create({ articles: [] }).payload
    ).toEqual({ articles: [] })
  })

  it('rejects legacy and mistyped article info fields', () => {
    const { pdpURL, ...withoutPdp } =
      OUT_MESSAGES.OutMessageArticleInfo.preset()!.articles[0]
    // @ts-expect-error pdpURL is required.
    const missingPdp: ArticleInfo = withoutPdp
    const legacy: ArticleInfo = {
      ...withoutPdp,
      pdpURL,
      // @ts-expect-error Now shopArticleNumber.
      hostShopArticleNumber: 'HOST-1',
    }
    const stringPrice: ArticleInfo = {
      ...withoutPdp,
      pdpURL,
      pricing: [
        {
          // @ts-expect-error Prices are numbers.
          retailUnitPrice: '12.50',
          allowancesAndCharges: [],
          effectiveRetailUnitPrice: 12.5,
          fromQuantity: 1,
        },
      ],
    }
    const rateOnly: ArticleInfo = {
      ...withoutPdp,
      pdpURL,
      // @ts-expect-error category is required.
      tax: { value: 19 },
    }
    const stringRate: ArticleInfo = {
      ...withoutPdp,
      pdpURL,
      // @ts-expect-error The tax rate is a number.
      tax: { category: 'S', value: '19' },
    }
    // @ts-expect-error Responses are batched.
    const single: ArticleInfoResponse = { article: {}, info: null }
    expect(pdpURL).toMatch(/^https:/)
  })

  it('answers the request preset with its positionId', () => {
    const request = IN_MESSAGES.InMessageRequestArticleInfo.preset()!
    const response = OUT_MESSAGES.OutMessageArticleInfo.preset()!
    expect(response.articles.map(({ positionId }) => positionId)).toEqual(
      request.articles.map(({ positionId }) => positionId)
    )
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

  it('provides complete punchout presets and an ordinary success/failure response', () => {
    const payload = IN_MESSAGES.InMessageCartPunchout.preset()!
    expect(payload.positions[0]).toMatchObject({
      positionId: expect.any(String),
      parentPositionId: null,
      type: 'layout',
      identifiers: { hostShopArticleNumber: expect.any(String) },
      quantity: {
        relation: 'independent',
        value: '1',
        total: '1',
        unitOfMeasure: 'PCE',
      },
      pricing: {
        unitPrice: expect.any(String),
        effectiveUnitPrice: expect.any(String),
        lineAmount: expect.any(String),
      },
      taxCategory: 'S',
    })
    expect(
      OUT_MESSAGES.OutMessageCartPunchoutResult.create({ success: false })
    ).toEqual({ type: 'cart-punchout-result', payload: { success: false } })
  })
})
