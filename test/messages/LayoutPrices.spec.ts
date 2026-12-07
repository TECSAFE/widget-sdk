import { describe, it, expect } from '@jest/globals'
import { IN_MESSAGES, OUT_MESSAGES } from '../../src/messages/Messages'
import type { LayoutPricesRequest, LayoutPricesResponse } from '../../src'

const prices = {
  requestId: 'req-1',
  positions: [
    {
      positionId: 'layout',
      pricing: [
        {
          retailUnitPrice: 119,
          allowancesAndCharges: [],
          effectiveRetailUnitPrice: 119,
          fromQuantity: 1,
        },
      ],
      tax: { category: 'S', value: 19 },
    },
  ],
}

describe('layout price response outcomes', () => {
  it('sends a correlated failure without fabricated pricing', () => {
    const response = OUT_MESSAGES.OutMessageLayoutPrices.create({
      requestId: 'failed-request',
      success: false,
      error: 'Could not calculate layout prices',
    })
    expect(JSON.parse(JSON.stringify(response))).toEqual({
      type: 'layout-prices',
      payload: {
        requestId: 'failed-request',
        success: false,
        error: 'Could not calculate layout prices',
      },
    })
  })

  it('permits failure without an error message', () => {
    expect(
      OUT_MESSAGES.OutMessageLayoutPrices.create({
        requestId: 'unavailable',
        success: false,
      }).payload
    ).toEqual({ requestId: 'unavailable', success: false })
  })

  it('keeps successes without a flag valid and supports an explicit success flag', () => {
    function display(response: LayoutPricesResponse): number | string {
      if (response.success === false) return response.error ?? 'Unavailable'
      return response.positions[0].pricing[0].effectiveRetailUnitPrice
    }
    expect(display(prices)).toBe(119)
    expect(display({ ...prices, success: true })).toBe(119)
    expect(display({ requestId: 'req-1', success: false })).toBe('Unavailable')
    expect(OUT_MESSAGES.OutMessageLayoutPrices.create(prices).payload).toEqual(
      prices
    )
  })

  it('requires a request ID and separates failure from successful pricing', () => {
    // @ts-expect-error Every response must echo its request ID.
    const missingId: LayoutPricesResponse = { success: false }
    // @ts-expect-error A successful response must include position prices.
    const missingPrices: LayoutPricesResponse = {
      requestId: 'req-1',
      success: true,
    }
    const mixed = { ...prices, success: false as const }
    // @ts-expect-error A failure must not carry prices that could be used accidentally.
    const failureWithPrices: LayoutPricesResponse = mixed
    const badError = { requestId: 'req-1', success: false as const, error: 503 }
    // @ts-expect-error Error messages are strings, not numeric status codes.
    const numericError: LayoutPricesResponse = badError
    expect(
      OUT_MESSAGES.OutMessageLayoutPrices.create({
        requestId: 'req-1',
        success: true,
        positions: prices.positions,
      }).payload
    ).toMatchObject({ requestId: 'req-1', success: true })
  })

  it('rejects removed and mistyped position fields', () => {
    const position = prices.positions[0]
    const { tax, ...withoutTax } = position
    const missingTax: LayoutPricesResponse = {
      requestId: 'req-1',
      // @ts-expect-error tax is required.
      positions: [withoutTax],
    }
    const rateOnly: LayoutPricesResponse = {
      requestId: 'req-1',
      positions: [
        {
          ...position,
          // @ts-expect-error category is required.
          tax: { value: 19 },
        },
      ],
    }
    const stringPrice: LayoutPricesResponse = {
      requestId: 'req-1',
      positions: [
        {
          ...position,
          pricing: [
            {
              // @ts-expect-error Prices are numbers.
              retailUnitPrice: '119.00',
              allowancesAndCharges: [],
              effectiveRetailUnitPrice: 119,
              fromQuantity: 1,
            },
          ],
        },
      ],
    }
    const stringRate: LayoutPricesResponse = {
      requestId: 'req-1',
      positions: [
        {
          ...position,
          // @ts-expect-error The tax rate is a number.
          tax: { category: 'S', value: '19' },
        },
      ],
    }
    const legacyRequest: LayoutPricesRequest = {
      requestId: 'req-1',
      positions: [],
      // @ts-expect-error tecsafeServices was removed.
      tecsafeServices: [],
    }
    expect(tax).toEqual({ category: 'S', value: 19 })
  })
})

describe('layout price request', () => {
  it('links every service and charge to its layout position', () => {
    const { positions } = IN_MESSAGES.InMessageRequestLayoutPrices.preset()!
    const [layout, ...children] = positions
    expect(positions.map(({ type, itemID }) => [type, itemID])).toEqual([
      ['layout', layout.positionId],
      ['service', 'laser'],
      ['charge', 'charge'],
    ])
    expect(layout.parentPositionId).toBeNull()
    expect(layout.pricing.map((scale) => scale.fromQuantity)).toEqual([1, 3])
    for (const child of children) {
      expect(child.parentPositionId).toBe(layout.positionId)
      expect(child.positionId).toBe(`${child.itemID}-${layout.positionId}`)
    }
  })

  it('answers with a preset that echoes every requested position', () => {
    const request = IN_MESSAGES.InMessageRequestLayoutPrices.preset()!
    const response = OUT_MESSAGES.OutMessageLayoutPrices.preset()!
    expect(response.positions!.map(({ positionId }) => positionId)).toEqual(
      request.positions.map(({ positionId }) => positionId)
    )
  })
})
