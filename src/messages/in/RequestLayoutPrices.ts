import { defineMessage } from '../Contract'
import { LayoutPricesRequest } from '../../types/LayoutPrices'

const layoutId = '3f6c1a2e-8b4d-4e9a-9c1f-2a7b5d0e4c11'

/**
 * Requests customer prices for a layout, its services and charges (recommended prices in net
 * EUR). Always reply, with success: false if prices cannot be calculated.
 * @category InMessage
 * @see {@link OutMessageLayoutPrices}
 */
export const InMessageRequestLayoutPrices = defineMessage<LayoutPricesRequest>(
  'request-layout-prices',
  undefined,
  () => ({
    requestId: 'example',
    positions: [
      {
        positionId: layoutId,
        parentPositionId: null,
        type: 'layout',
        itemID: layoutId,
        pricing: [
          { recommendedRetailUnitPrice: '50.00', fromQuantity: 1 },
          { recommendedRetailUnitPrice: '40.00', fromQuantity: 3 },
        ],
        taxCategory: 'S',
      },
      {
        positionId: `laser-${layoutId}`,
        parentPositionId: layoutId,
        type: 'service',
        itemID: 'laser',
        pricing: [{ recommendedRetailUnitPrice: '0.50', fromQuantity: 1 }],
        taxCategory: 'S',
      },
      {
        positionId: `charge-${layoutId}`,
        parentPositionId: layoutId,
        type: 'charge',
        itemID: 'charge',
        pricing: [{ recommendedRetailUnitPrice: '2.00', fromQuantity: 1 }],
        taxCategory: 'S',
      },
    ],
  })
)
