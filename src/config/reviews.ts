/*
 * Reviews shown on the home page. Only real couples, and only with their
 * permission: reviews couples send from their dashboard arrive by email,
 * marked "may be shown" or not. Copy the ones that may be shown here, as
 * they wrote them (you can shorten, not change, their words). The section
 * stays hidden while this list is empty.
 *
 * Example:
 *   { names: 'Riya & Kabir', city: 'Pune', month: 'Feb 2027', rating: 5,
 *     text: 'Our dadi recorded a blessing from Indore. We cried.' },
 */
export type Review = { names: string; city?: string; month?: string; rating: 1 | 2 | 3 | 4 | 5; text: string };

export const REVIEWS: Review[] = [];
