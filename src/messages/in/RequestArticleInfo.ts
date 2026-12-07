import { defineMessage } from '../Contract'
import { ArticleInfoRequest } from '../../types/ArticleInfo'

/**
 * Requests shop details for articles. Reply once with {@link OutMessageArticleInfo}, omitting
 * articles that cannot be found (articles: [] when none can).
 * @category InMessage
 * @see {@link OutMessageArticleInfo}
 */
export const InMessageRequestArticleInfo = defineMessage<ArticleInfoRequest>(
  'request-article-info',
  undefined,
  () => ({
    articles: [
      {
        positionId: '7d2e9b40-5c1a-4f3e-8a6d-1b9c0e4f2a73',
        supplierArticleNumber: 'SUP-4711',
        manufacturerArticleNumber: 'MFR-HAMMER-300',
        gtin: '04012345678901',
      },
    ],
  })
)
