import JSZip from "jszip";
import { saveAs } from "file-saver";
import type { GeneratedFile } from "@/types";

export async function createZip(
  files: GeneratedFile[],
  projectName: string
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder(projectName);
  if (!folder) throw new Error("Failed to create zip folder");

  for (const file of files) {
    folder.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${projectName}.zip`);
}
