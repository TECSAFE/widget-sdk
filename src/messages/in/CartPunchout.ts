import { defineMessage } from '../Contract'
import { CartPunchoutRequest } from '../../types/CartPunchout'

const layoutId = '3f6c1a2e-8b4d-4e9a-9c1f-2a7b5d0e4c11'

/**
 * Transfers layouts, services, charges and shop articles to the host cart. Respond with
 * {@link OutMessageCartPunchoutResult}, one result per position.
 * @category InMessage
 * @see {@link OutMessageCartPunchoutResult}
 */
export const InMessageCartPunchout = defineMessage<CartPunchoutRequest>(
  'cart-punchout',
  undefined,
  () => ({
    positions: [
      {
        positionId: layoutId,
        parentPositionId: null,
        type: 'layout',
        itemID: layoutId,
        description: {
          title: { en: 'Foam inlay', de: 'Schaumstoffeinlage' },
          customerTitle: { en: 'Hammer layout' },
          description: { en: 'Custom inlay 600 x 300 x 30 mm', de: null },
        },
        quantity: { total: '2', unitOfMeasure: 'PCE' },
        recommendedRetailUnitPrice: '50.00',
        taxCategory: 'S',
        meta: {
          material: {
            quality: 'LD45',
            depthInMm: '30',
            widthInMm: '600',
            heightInMm: '300',
            layerColors: [
              { hexColor: '#000000', name: { en: 'Black', de: 'Schwarz' } },
              { hexColor: '#FFD500', name: { en: 'Yellow', de: 'Gelb' } },
            ],
          },
          thumbnailURL: 'https://example.com/thumbnail.png',
          imageURL: 'https://example.com/image.png',
          itemCount: { tools: 30, Freeform: 5, Laser: 10, Grip: 2 },
        },
      },
      {
        positionId: `laser-${layoutId}`,
        parentPositionId: layoutId,
        type: 'service',
        itemID: 'laser',
        description: {
          title: { en: 'Laser engraving', de: 'Lasergravur' },
          description: { en: 'Engraving of tool labels', de: null },
        },
        quantity: { total: '2', unitOfMeasure: 'PCE' },
        recommendedRetailUnitPrice: '0.50',
        taxCategory: 'S',
      },
      {
        positionId: `charge-${layoutId}`,
        parentPositionId: layoutId,
        type: 'charge',
        itemID: 'charge',
        description: {
          title: { en: 'Surcharge', de: 'Teuerungszuschlag' },
          description: { en: 'Inflation Surcharge', de: null },
        },
        quantity: { total: '1', unitOfMeasure: 'PCE' },
        recommendedRetailUnitPrice: '2.00',
        taxCategory: 'S',
      },
      {
        positionId: 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
        parentPositionId: layoutId,
        type: 'shopArticle',
        shopArticleNumber: 'Shop-4711',
        quantity: { total: '1', unitOfMeasure: 'PCE' },
      },
    ],
  })
)
