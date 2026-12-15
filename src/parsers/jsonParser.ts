import { promises as fs } from "fs";

/**
 * Reads a JSON file and returns its parsed contents
 * @param filePath - Path to the JSON file
 * @returns Promise<unknown> - Parsed JSON data
 */
export async function readJSONFile(filePath: string): Promise<unknown> {
  try {
    const fileContent = await fs.readFile(filePath, "utf-8");
    return JSON.parse(fileContent);
  } catch (error) {
    throw new Error(`Error reading JSON file: ${error}`, {
      cause: error,
    });
  }
}

/**
 * Writes JavaScript data to a JSON file
 * @param filePath - Path where the JSON file should be written
 * @param data - Data to write
 * @returns Promise<void>
 */
export async function writeJSONFile(
  filePath: string,
  data: unknown,
): Promise<void> {
  try {
    const jsonContent = JSON.stringify(data, null, 2);

    if (jsonContent === undefined) {
      throw new Error("Data cannot be serialized to JSON");
    }

    await fs.writeFile(filePath, jsonContent, "utf-8");
  } catch (error) {
    throw new Error(`Error writing JSON file: ${error}`, {
      cause: error,
    });
  }
}
