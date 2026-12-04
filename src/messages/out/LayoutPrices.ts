import { defineMessage } from '../Contract'
import { LayoutPricesResponse } from '../../types/LayoutPrices'

const layoutId = '3f6c1a2e-8b4d-4e9a-9c1f-2a7b5d0e4c11'
const rebate = {
  reason: 'individual customer rebate',
  type: 'percentage' as const,
  value: '-2',
}

/**
 * Customer prices per position, echoing requestId and positionIds. On failure send
 * success: false without positions.
 * @category OutMessage
 * @see {@link InMessageRequestLayoutPrices}
 */
export const OutMessageLayoutPrices = defineMessage<LayoutPricesResponse>(
  'layout-prices',
  undefined,
  () => ({
    requestId: 'example',
    success: true,
    positions: [
      {
        positionId: layoutId,
        pricing: [
          {
            retailUnitPrice: '50.80',
            allowancesAndCharges: [rebate],
            effectiveRetailUnitPrice: '49.78',
            fromQuantity: 1,
          },
          {
            retailUnitPrice: '40.34',
            allowancesAndCharges: [rebate],
            effectiveRetailUnitPrice: '39.53',
            fromQuantity: 3,
          },
        ],
        tax: { category: 'S', value: '19' },
      },
      {
        positionId: `laser-${layoutId}`,
        pricing: [
          {
            retailUnitPrice: '0.50',
            allowancesAndCharges: [],
            effectiveRetailUnitPrice: '0.50',
            fromQuantity: 1,
          },
        ],
        tax: { category: 'S', value: '19' },
      },
      {
        positionId: `charge-${layoutId}`,
        pricing: [
          {
            retailUnitPrice: '2.00',
            allowancesAndCharges: [],
            effectiveRetailUnitPrice: '2.00',
            fromQuantity: 1,
          },
        ],
        tax: { category: 'S', value: '19' },
      },
    ],
  })
)
