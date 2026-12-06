/**
 * The kit's spring, `--ease-spring` in the theme, as the points of its `linear()`: the share of
 * the move done at each share of its 600ms. Only the drawing of the curve reads them; what moves
 * on the page moves on the token itself.
 */
export const SPRING_MS = 600;

export const SPRING: [progress: number, time: number][] = [
	[0, 0],
	[0.002, 0.6],
	[0.007, 1.2],
	[0.015, 1.8],
	[0.026, 2.4],
	[0.041, 3.1],
	[0.06, 3.8],
	[0.108, 5.3],
	[0.157, 6.6],
	[0.214, 8],
	[0.467, 13.7],
	[0.577, 16.3],
	[0.631, 17.7],
	[0.682, 19.1],
	[0.73, 20.5],
	[0.771, 21.8],
	[0.808, 23.1],
	[0.844, 24.5],
	[0.874, 25.8],
	[0.903, 27.2],
	[0.928, 28.6],
	[0.952, 30.1],
	[0.972, 31.6],
	[0.988, 33.1],
	[1.01, 35.7],
	[1.025, 38.5],
	[1.034, 41.6],
	[1.038, 45],
	[1.035, 50.1],
	[1.012, 64.2],
	[1.003, 73],
	[0.999, 83.7],
	[1, 100]
];
