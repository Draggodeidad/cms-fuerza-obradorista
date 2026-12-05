import { expect, it } from 'vitest';
import { assignImageNodeIds, imageNodeId } from './node-views';

it('assigns distinct ids in document order and keeps the first as the requirements target', () => {
  const host = document.createElement('div');
  for (const id of ['a', 'b', 'a', 'a']) {
    const image = document.createElement('figure');
    image.dataset.editorMediaId = id;
    host.appendChild(image);
  }
  assignImageNodeIds(host, 'body');
  expect([...host.children].map((node) => node.id)).toEqual([
    imageNodeId('body', 'a'),
    imageNodeId('body', 'b'),
    imageNodeId('body', 'a', 2),
    imageNodeId('body', 'a', 3),
  ]);
  host.children[0]?.remove();
  assignImageNodeIds(host, 'body');
  expect(host.children[1]?.id).toBe(imageNodeId('body', 'a'));
});
