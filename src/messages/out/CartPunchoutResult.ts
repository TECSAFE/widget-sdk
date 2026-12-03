import { defineMessage } from '../Contract'
import { CartPunchoutResult } from '../../types/CartPunchout'

const layoutId = '3f6c1a2e-8b4d-4e9a-9c1f-2a7b5d0e4c11'

/**
 * Reply once with a result for every punchout position. On failure the widget keeps the
 * layout so the customer can retry.
 * @category OutMessage
 * @see {@link InMessageCartPunchout}
 */
export const OutMessageCartPunchoutResult = defineMessage<CartPunchoutResult>(
  'cart-punchout-result',
  undefined,
  () => ({
    positions: [
      layoutId,
      `laser-${layoutId}`,
      `charge-${layoutId}`,
      'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
    ].map((positionId) => ({ positionId, success: true })),
  })
)
