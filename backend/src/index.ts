export interface Env {
	AI: any;
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET,HEAD,POST,OPTIONS',
			'Access-Control-Max-Age': '86400',
			"Access-Control-Allow-Headers": "Content-Type",
		};

		if (request.method === "OPTIONS") {
			return new Response(null, { headers: corsHeaders });
		}

		if (request.method !== 'POST') {
			return new Response('Method not allowed', { status: 405, headers: corsHeaders });
		}

		try {
			const body: any = await request.json();

			if (!body.text) {
				return new Response('Missing text', { status: 400, headers: corsHeaders });
			}

			let params: any = { text: body.text };
			
			if (body.speaker) params.speaker = body.speaker;
			if (body.encoding) params.encoding = body.encoding;
			if (body.container) params.container = body.container;
			if (body.sample_rate) params.sample_rate = body.sample_rate;
			if (body.bit_rate) params.bit_rate = body.bit_rate;

			// Generate audio stream
			const response = await env.AI.run('@cf/deepgram/aura-2-en', params);

			return new Response(response, {
				headers: {
					'Content-Type': 'audio/mpeg',
					...corsHeaders
				}
			});

		} catch (e: any) {
			return new Response(e.message, { status: 500, headers: corsHeaders });
		}
	},
};
