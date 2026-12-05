/**
 * Maps the yellow and black theme onto the ChaiAuth SDK's CSS variables, so the SDK forms look native here
 * (white inputs, yellow pill button). Unset tokens inherit from the page.
 */
export const CHAIAUTH_THEME_CLASS =
  "[--chaiauth-primary:#f5c542] [--chaiauth-primary-fg:#12100b] [--chaiauth-input-bg:#ffffff] [--chaiauth-border:#e7e1d0] [--chaiauth-fg:#12100b] [--chaiauth-muted:#6b665a] [--chaiauth-radius:0.75rem] [&_.chaiauth-submit]:!h-12 [&_.chaiauth-submit]:!rounded-full [&_.chaiauth-submit]:!shadow-none";
