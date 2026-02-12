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

  const actions: any[] = [];
  let requestIndex = 0;

  for (const entry of entries) {
    const request = entry.request;
    const url = request.url;

    if (url.includes('http://transaction-marker/start')) {
      const name = new URL(url).searchParams.get('name');
      actions.push({ type: 'transaction_start', name: name || 'Unknown_Transaction' });
    } else if (url.includes('http://transaction-marker/end')) {
      const name = new URL(url).searchParams.get('name');
      actions.push({ type: 'transaction_end', name: name || 'Unknown_Transaction' });
    } else {
      requestIndex++;
      actions.push({
        type: 'request',
        stepName: `Step_${requestIndex}_${request.method}`,
        url: request.url,
        method: request.method,
        snapshot: `t${requestIndex}.inf`
      });
    }
  }

  // Filter out empty transactions
  const filteredActions: any[] = [];
  let currentTransactionStart: any = null;
  let currentTransactionRequests: any[] = [];

  for (const action of actions) {
    if (action.type === 'transaction_start') {
      if (currentTransactionStart) {
        // Previous transaction didn't end properly or nested? 
        // For now assuming flat list or auto-close. 
        // But actually we just want to buffer.
        // Simplest approach for flat transactions:
        // If we hit a start, we buffer it.
        // If we hit requests, we add to buffer.
        // If we hit end, we check if buffer has requests.
        // Nested transactions complicate this. 
        // Let's assume non-nested for now based on Cucumber steps.
      }
      currentTransactionStart = action;
      currentTransactionRequests = [];
    } else if (action.type === 'transaction_end') {
      if (currentTransactionStart) {
        if (currentTransactionRequests.length > 0) {
          filteredActions.push(currentTransactionStart);
          filteredActions.push(...currentTransactionRequests);
          filteredActions.push(action);
        }
        currentTransactionStart = null;
        currentTransactionRequests = [];
      } else {
        // End without start? Should not happen with our logic but strictly just push it if it's there? 
        // Or ignore orphan ends? content is safer to ignore orphan ends in this specific filter logic
      }
    } else {
      if (currentTransactionStart) {
        currentTransactionRequests.push(action);
      } else {
        filteredActions.push(action);
      }
    }
  }
  // Flush remaining if any? No, transaction must end to be valid.

  generateFiles(
    tree,
    path.join(__dirname, 'files/src'),
    outputDir,
    {
      actions: filteredActions,
      ...options
    }
  );
}

export default loadrunnerGenerator;


