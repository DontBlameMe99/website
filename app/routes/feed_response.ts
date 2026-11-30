/**
 * The feeds differ only in their payload and content type, and each one is
 * served whole, so the three loaders share this response.
 */
export function feedResponse(body: string, contentType: string) {
	return new Response(body, {
		headers: { "Content-Type": contentType },
	});
}
