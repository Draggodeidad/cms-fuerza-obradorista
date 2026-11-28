declare global {
  namespace App {
    interface Platform {
      env: Cloudflare.Env;
      ctx: ExecutionContext;
    }
  }
}

export {};
