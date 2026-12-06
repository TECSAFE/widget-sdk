import { defineMessage } from '../Contract'
import { ArticleInfoResponse } from '../../types/ArticleInfo'

/**
 * Shop details per found article, echoing its positionId. Prices follow the session configuration.
 * @category OutMessage
 * @see {@link InMessageRequestArticleInfo}
 */
export const OutMessageArticleInfo = defineMessage<ArticleInfoResponse>(
  'article-info',
  undefined,
  () => ({
    articles: [
      {
        positionId: '7d2e9b40-5c1a-4f3e-8a6d-1b9c0e4f2a73',
        shopArticleNumber: 'Shop-4711',
        pricing: [
          {
            retailUnitPrice: '12.50',
            allowancesAndCharges: [
              {
                reason: 'individual customer rebate',
                type: 'percentage',
                value: '-1.5',
              },
            ],
            effectiveRetailUnitPrice: '12.31',
            fromQuantity: 1,
          },
        ],
        tax: { category: 'S', value: '19' },
        availableStock: true,
        pdpURL: 'https://shop.example/p/shop-4711',
        downloads: ['https://shop.example/manual.pdf'],
        images: ['https://shop.example/image.png'],
      },
    ],
  })
)
