import { Tree, generateFiles } from '@nx/devkit';
import * as path from 'path';
import { LoadrunnerGeneratorSchema } from './schema';

export async function loadrunnerGenerator(
  tree: Tree,
  options: LoadrunnerGeneratorSchema,
) {
  const harPath = options.harPath;
  const outputDir = options.outputDir;

  if (!tree.exists(harPath)) {
    console.error(`HAR file not found: ${harPath}`);
    throw new Error(`HAR file not found: ${harPath}`);
  }

  const harContent = tree.read(harPath, 'utf-8');
  if (!harContent) {
    throw new Error(`Could not read HAR file: ${harPath}`);
  }

  const harData = JSON.parse(harContent);
  const entries = harData.log?.entries || [];

  const steps = entries.map((entry: any, index: number) => {
    const request = entry.request;
    return {
      stepName: `Step_${index + 1}_${request.method}`,
      url: request.url,
      method: request.method,
      snapshot: `t${index + 1}.inf`
    };
  });

  generateFiles(
    tree,
    path.join(__dirname, 'files/src'),
    outputDir,
    {
      steps,
      ...options
    }
  );
}

export default loadrunnerGenerator;


