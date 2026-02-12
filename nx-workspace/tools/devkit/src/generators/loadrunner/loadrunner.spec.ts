import { createTreeWithEmptyWorkspace } from '@nx/devkit/testing';
import { Tree, readProjectConfiguration } from '@nx/devkit';

import { loadrunnerGenerator } from './loadrunner';
import { LoadrunnerGeneratorSchema } from './schema';

describe('loadrunner generator', () => {
  let tree: Tree;
  const options: LoadrunnerGeneratorSchema = { name: 'test' };

  beforeEach(() => {
    tree = createTreeWithEmptyWorkspace();
  });

  it('should run successfully', async () => {
    await loadrunnerGenerator(tree, options);
    const config = readProjectConfiguration(tree, 'test');
    expect(config).toBeDefined();
  });
});
