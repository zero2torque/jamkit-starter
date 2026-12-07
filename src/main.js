import { mountRelay } from './relay.js';

mountRelay({
  title: 'Relay Practice',
  eyebrow: 'JAMKIT STARTER / TRAINING DECK',
  summary: 'Pick up the amber core and bring it back to the mint dock. Finish two training runs before time runs out.',
  stages: [
    { seconds: 22, cores: [[-3, -2.2]], drones: [] },
    { seconds: 24, cores: [[-4, 2], [3.6, -2.8]], drones: [] }
  ]
});
