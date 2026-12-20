import { spawn } from 'node:child_process';

const npmCli = process.env.npm_execpath;

if (!npmCli) {
  console.error('Run this script with `npm run dev` from the project root.');
  process.exit(1);
}

const services = [
  { name: 'web', args: ['run', 'start'] },
  { name: 'api', args: ['--prefix', 'server', 'run', 'start:dev'] },
];

const children = services.map(({ name, args }) => {
  const child = spawn(process.execPath, [npmCli, ...args], {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
  });

  child.on('error', (error) => {
    console.error(`[${name}] Could not start: ${error.message}`);
    stopServices(1);
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] Exited with code ${code}.`);
      stopServices(code);
    }
  });

  return child;
});

let stopping = false;

function stopServices(exitCode = 0) {
  if (stopping) return;
  stopping = true;

  for (const child of children) {
    if (child.exitCode === null) child.kill('SIGINT');
  }

  process.exitCode = exitCode;
}

process.on('SIGINT', () => stopServices());
process.on('SIGTERM', () => stopServices());
