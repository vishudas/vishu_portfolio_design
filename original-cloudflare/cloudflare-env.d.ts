declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    PORTFOLIO_GATEWAY_KEY?: string;
    PORTFOLIO_NOTIFICATION_TO?: string;
  }
}
