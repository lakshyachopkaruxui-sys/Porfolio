import fs from 'node:fs/promises';
import path from 'node:path';
import {PDFDocument, PDFDict, PDFArray, PDFName, PDFString, PDFHexString} from 'pdf-lib';

const resumeBase = 'Lakshya-Chopkar-Product-Designer-Resume';
const originalName = resumeBase + '.pdf';
const previewName = resumeBase + '.preview.pdf';

// Keep the signed-off PDF untouched. Only the build output for a preview gets
// a second copy whose portfolio annotations lead to that preview's case studies.
export async function prepareResume({publicRoot, productionOrigin, previewOrigin}) {
  const directory = path.join(publicRoot, 'normal-portfolio', 'assets');
  const output = path.join(directory, previewName);
  if (!previewOrigin) {
    await fs.rm(output, {force: true});
    return originalName;
  }
  const pdf = await PDFDocument.load(await fs.readFile(path.join(directory, originalName)), {updateMetadata: false});
  for (const page of pdf.getPages()) {
    const annotations = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray);
    for (const annotation of annotations?.asArray() || []) {
      const link = pdf.context.lookup(annotation, PDFDict);
      const action = link.lookupMaybe(PDFName.of('A'), PDFDict);
      const uri = action?.lookupMaybe(PDFName.of('URI'), PDFString, PDFHexString);
      if (!uri) continue;
      const url = URL.parse(uri.decodeText());
      if (url?.origin !== productionOrigin) continue;
      const project = /^#project-([a-z0-9-]+)$/.exec(url.hash);
      const destination = project && url.pathname === '/normal-portfolio/'
        ? '/normal-portfolio/work/' + project[1] + '/'
        : url.pathname + url.search + url.hash;
      action.set(PDFName.of('URI'), PDFString.of(new URL(destination, previewOrigin).href));
    }
  }
  await fs.writeFile(output, await pdf.save());
  return previewName;
}
