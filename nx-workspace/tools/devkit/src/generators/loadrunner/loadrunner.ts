import * as path from 'path';
import { LoadrunnerGeneratorSchema } from './schema';
import { Tree } from '@nx/devkit';

export async function loadrunnerGenerator(
  tree: Tree,
  options: LoadrunnerGeneratorSchema,
) {
  const harPath = options.harPath;
  const outputDir = options.outputDir;

  if (!tree.exists(harPath)) {
    console.error(`HAR file not found: ${harPath}`);
    // In a generator, throwing might be better or just returning.
    throw new Error(`HAR file not found: ${harPath}`);
  }

  const harContent = tree.read(harPath, 'utf-8');
  if (!harContent) {
    throw new Error(`Could not read HAR file: ${harPath}`);
  }

  const harData = JSON.parse(harContent);
  const entries = harData.log?.entries || [];

  let actionContent = `Action()
{
`;

  entries.forEach((entry: any, index: number) => {
    const request = entry.request;
    const url = request.url;
    const method = request.method;

    // Simple heuristic to name the transaction/step
    const stepName = `Step_${index + 1}_${method}`;

    actionContent += `\tweb_custom_request("${stepName}",
\t\t"URL=${url}",
\t\t"Method=${method}",
\t\t"Resource=0",
\t\t"RecContentType=text/html",
\t\t"Referer=",
\t\t"Snapshot=t${index + 1}.inf",
\t\t"Mode=HTML",
\t\tLAST);
\n`;
  });

  actionContent += `\treturn 0;
}
`;

  tree.write(path.join(outputDir, 'Action.c'), actionContent);
  tree.write(path.join(outputDir, 'vuser_init.c'), 'vuser_init()\n{\n\treturn 0;\n}\n');
  tree.write(path.join(outputDir, 'vuser_end.c'), 'vuser_end()\n{\n\treturn 0;\n}\n');

  // We don't format files here as C files might not be supported by prettier setup or might not need it, 
  // but if we wanted to we could. For now, skipping formatFiles(tree) for C files or just leaving it compatible.
  // Actually, formatFiles might try to format everything.
  // Let's explicitly format if needed, but C is not standard.
  // I will omit formatFiles for now to match the "copy logic" requirement.
}

export default loadrunnerGenerator;
