import path from "path";
import logger from "./util/logger";
import { readCSVFile } from "./parsers/csvParser";
import { readJSONFile } from "./parsers/jsonParser";
import { readXMLFile } from "./parsers/xmlParser";

/**
 * Reads a file using the appropriate parser based on its extension.
 * @param filePath - The path of the file to parse.
 * @returns The parsed file contents.
 */
export async function parseFile(filePath: string): Promise<unknown> {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case ".csv":
      return await readCSVFile(filePath);

    case ".json":
      return await readJSONFile(filePath);

    case ".xml":
      return await readXMLFile(filePath);

    default:
      throw new Error(`Unsupported file format: ${extension}`);
  }
}

/**
 * Main application function.
 */
export async function main(): Promise<void> {
  const files = [
    "src/data/cake orders.csv",
    "src/data/book orders.json",
    "src/data/toy orders.xml",
  ];

  for (const filePath of files) {
    try {
      logger.info(`Processing file: ${filePath}`);

      const data = await parseFile(filePath);

      logger.info(JSON.stringify(data, null, 2));

      logger.info(`Successfully processed: ${filePath}`);
    } catch (error) {
      logger.error(`Error processing ${filePath}: ${error}`);
      process.exitCode = 1;
    }
  }
}

// Execute only when this file is run directly.
if (require.main === module) {
  void main();
}
