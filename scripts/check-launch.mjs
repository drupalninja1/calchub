import config from '../src/site-config.json' with { type: 'json' };
import { launchErrors } from '../src/launch-config.js';
const errors=launchErrors(config);
if (errors.length) { console.error('Production configuration is incomplete:\n' + errors.map(e => `- ${e}`).join('\n')); process.exitCode = 1; }
else console.log('Public identity and domain configuration passed. Review DEPLOYMENT.md before uploading.');
