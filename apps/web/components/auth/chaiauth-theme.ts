/**
 * Maps the golden theme onto the ChaiAuth SDK's CSS variables, so the SDK forms look native here
 * (white inputs on the grey page, near-black primary button). Unset tokens inherit from the page.
 */
export const CHAIAUTH_THEME_CLASS =
  "[--chaiauth-primary:#111111] [--chaiauth-primary-fg:#ffffff] [--chaiauth-input-bg:#ffffff] [--chaiauth-border:#e0e0df] [--chaiauth-fg:#111111] [--chaiauth-muted:#666666] [--chaiauth-radius:0.75rem]";
