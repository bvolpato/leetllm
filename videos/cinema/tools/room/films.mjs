import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const studio = path.resolve(
  process.env.LEETLLM_CINEMA_STUDIO || fileURLToPath(new URL('../../', import.meta.url)),
);
export const output = path.resolve(process.env.SHOW || path.join(studio, 'screening'));

export const names = {
  transformer: ['Transformer', 'Why does Robin Hood become Robin Williams?', 189],
  hallucination: ['Hallucinations', 'Why would an AI invent a birthday?', 200],
  descent: ['Gradient Descent', 'How does a model learn to predict a geyser?', 216],
  dice: ['Sampling', 'How can one question get two different answers?', 110],
  diffusion: ['Diffusion', 'Why does an AI image of a cat have an unreadable caption?', 5],
  quantization: ['Quantization', 'Can rounding the weights change the answer?', 5],
  backprop: ['Backpropagation', 'How can changing one weight make every answer four?', 10],
  moe: ['Mixture of Experts', 'Where does a token go when a model has many experts?', 35],
  reasoning: ['Reasoning', 'Where did 30 centimeters of snow go?', 15],
  'reward-hacking': ['Reward Hacking', 'Why would a racing boat avoid the finish line?', 12],
  interpretability: [
    'Interpretability',
    'What happens when you turn up a single feature in a model?',
    4,
  ],
  'prompt-injection': ['Prompt Injection', 'Who turned the lighthouse gold?', 12],
};

export const library = {
  ...names,
  tokens: ['Tokens', 'What makes strawberry so hard to spell?', 37],
  attention: ['Attention', 'How does a translator choose the right meaning of trunk?', 282],
  'kv-cache': ['KV Cache', 'Why can changing one letter bring back a long wait?', 319],
  'transformer-lesson': ['Transformer · One layer at a time', 'How does a clue reach Robin?', 92.2],
};

export function slugOf(name) {
  if (!Object.hasOwn(library, name))
    throw Error('Choose a film from ' + Object.keys(library).join(', '));
  if (name === 'transformer-lesson') return 'transformer-3';
  return name === 'tokens' ? name : name + '-2';
}
