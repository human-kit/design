#!/usr/bin/env node
import { run } from './index.ts';

run(process.argv.slice(2)).catch((error: unknown) => {
	console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
	// Not `process.exit(1)`: exiting while fetch still closes its sockets aborts Node on
	// Windows with a libuv assertion (UV_HANDLE_CLOSING). The code lets the loop drain.
	process.exitCode = 1;
});
