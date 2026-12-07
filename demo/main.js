import { mountRelay } from '../src/relay.js';

mountRelay({
  title: 'Night Relay',
  eyebrow: 'RECOVERY MISSION / OUTPOST 07',
  summary: 'The outpost is going dark. Ferry its signal cores to the mint dock, one at a time. Steer clear of the red sweepers.',
  demo: true,
  stages: [
    { seconds: 30, cores: [[-3.7, -0.4], [4.1, -2]], drones: [[1.6, -1.2, 1.45, 1.65]] },
    { seconds: 33, cores: [[-4.3, 2.3], [4.3, 1.4], [0.3, -3.45]], drones: [[-1.7, -0.8, 1.3, 1.8], [2.8, -0.5, 1.05, -2.1]] }
  ]
});
