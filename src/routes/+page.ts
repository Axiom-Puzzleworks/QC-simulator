// LOCAL ONLY, NOT PORTED. The explorer lives at the same path as on the live
// site, so the local root simply sends visitors there.
import { redirect } from '@sveltejs/kit';
import { EXPLORER_PATH } from '$lib/quantum/modules';

export function load(): never {
	redirect(307, EXPLORER_PATH);
}
