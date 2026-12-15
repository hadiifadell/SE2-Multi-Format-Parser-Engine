import { promises as fs } from "fs";
import { XMLParser, XMLBuilder, XMLValidator } from "fast-xml-parser";

/**
 * Reads an XML file and returns its parsed contents
 * @param filePath - Path to the XML file
 * @returns Promise<unknown> - Parsed XML data
 */
export async function readXMLFile(filePath: string): Promise<unknown> {
  try {
    const fileContent = await fs.readFile(filePath, "utf-8");

    const validation = XMLValidator.validate(fileContent);

    if (validation !== true) {
      throw new Error(validation.err.msg);
    }

    const parser = new XMLParser({
      ignoreAttributes: false,
      parseTagValue: false,
      trimValues: true,
    });

    return parser.parse(fileContent);
  } catch (error) {
    throw new Error(`Error reading XML file: ${error}`, { cause: error });
  }
}

/**
 * Writes JavaScript data to an XML file
 * @param filePath - Path where the XML file should be written
 * @param data - Data to write
 * @returns Promise<void>
 */
export async function writeXMLFile(
  filePath: string,
  data: unknown,
): Promise<void> {
  try {
    const builder = new XMLBuilder({
      ignoreAttributes: false,
      format: true,
      indentBy: "  ",
    });

    const xmlContent = builder.build(data);

    const validation = XMLValidator.validate(xmlContent);

    if (validation !== true) {
      throw new Error(validation.err.msg);
    }

    await fs.writeFile(filePath, xmlContent, "utf-8");
  } catch (error) {
    throw new Error(`Error writing XML file: ${error}`, {
      cause: error,
    });
  }
}
