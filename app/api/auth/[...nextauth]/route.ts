import { accountServices } from '../../../../lib/accounts/auth.ts';

function handle(request: Request): Promise<Response> | Response {
  const services = accountServices();
  return services ? services.auth.handler(request) : new Response(null, { status: 503 });
}

export { handle as GET, handle as POST };
