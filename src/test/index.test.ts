import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";

import { parseFile, main } from "../index";
import logger from "../util/logger";
import { readCSVFile } from "../parsers/csvParser";
import { readJSONFile } from "../parsers/jsonParser";
import { readXMLFile } from "../parsers/xmlParser";

// Mock the three parser modules
jest.mock("../parsers/csvParser");
jest.mock("../parsers/jsonParser");
jest.mock("../parsers/xmlParser");

// Mock the logger to avoid unnecessary logging
jest.mock("../util/logger", () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("Parser Engine", () => {
  // Reset mocks before each test
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe("parseFile", () => {
    it("should select the CSV parser for CSV files", async () => {
      // Arrange
      const filePath = "src/data/cake orders.csv";

      const expected = [
        ["1", "Chocolate", "25"],
        ["2", "Vanilla", "30"],
      ];

      jest.mocked(readCSVFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readCSVFile).toHaveBeenCalledWith(filePath);
      expect(readJSONFile).not.toHaveBeenCalled();
      expect(readXMLFile).not.toHaveBeenCalled();
    });

    it("should select the JSON parser for JSON files", async () => {
      // Arrange
      const filePath = "src/data/book orders.json";

      const expected = [
        { id: 2001, title: "JavaScript" },
        { id: 2002, title: "TypeScript" },
      ];

      jest.mocked(readJSONFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readJSONFile).toHaveBeenCalledWith(filePath);
      expect(readCSVFile).not.toHaveBeenCalled();
      expect(readXMLFile).not.toHaveBeenCalled();
    });

    it("should select the XML parser for XML files", async () => {
      // Arrange
      const filePath = "src/data/toy orders.xml";

      const expected = {
        data: {
          row: {
            OrderID: "5001",
            Type: "Plush Toy",
          },
        },
      };

      jest.mocked(readXMLFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readXMLFile).toHaveBeenCalledWith(filePath);
      expect(readCSVFile).not.toHaveBeenCalled();
      expect(readJSONFile).not.toHaveBeenCalled();
    });

    it("should support uppercase CSV extensions", async () => {
      // Arrange
      const filePath = "orders.CSV";
      const expected = [["1", "Chocolate"]];

      jest.mocked(readCSVFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readCSVFile).toHaveBeenCalledWith(filePath);
    });

    it("should support uppercase JSON extensions", async () => {
      // Arrange
      const filePath = "orders.JSON";
      const expected = { id: 2001 };

      jest.mocked(readJSONFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readJSONFile).toHaveBeenCalledWith(filePath);
    });

    it("should support uppercase XML extensions", async () => {
      // Arrange
      const filePath = "orders.XML";
      const expected = { toy: { Type: "Puzzle" } };

      jest.mocked(readXMLFile).mockResolvedValue(expected);

      // Act
      const result = await parseFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(readXMLFile).toHaveBeenCalledWith(filePath);
    });

    it("should reject unsupported file formats", async () => {
      // Arrange
      const filePath = "orders.txt";

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Unsupported file format: .txt");

      expect(readCSVFile).not.toHaveBeenCalled();
      expect(readJSONFile).not.toHaveBeenCalled();
      expect(readXMLFile).not.toHaveBeenCalled();
    });

    it("should reject files without an extension", async () => {
      // Arrange
      const filePath = "orders";

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Unsupported file format");
    });

    it("should reject an empty file path", async () => {
      // Arrange
      const filePath = "";

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Unsupported file format");
    });

    it("should propagate CSV parser errors", async () => {
      // Arrange
      const filePath = "missing.csv";

      jest
        .mocked(readCSVFile)
        .mockRejectedValue(new Error("Error reading CSV file"));

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Error reading CSV file");
    });

    it("should propagate JSON parser errors", async () => {
      // Arrange
      const filePath = "invalid.json";

      jest
        .mocked(readJSONFile)
        .mockRejectedValue(new Error("Error reading JSON file"));

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Error reading JSON file");
    });

    it("should propagate XML parser errors", async () => {
      // Arrange
      const filePath = "invalid.xml";

      jest
        .mocked(readXMLFile)
        .mockRejectedValue(new Error("Error reading XML file"));

      // Act
      const result = parseFile(filePath);

      // Assert
      await expect(result).rejects.toThrow("Error reading XML file");
    });
  });
});

describe("Main Application", () => {
  const originalExitCode = process.exitCode;

  beforeEach(() => {
    jest.resetAllMocks();
    process.exitCode = 0;

    jest.mocked(readCSVFile).mockResolvedValue([["1", "Chocolate", "25"]]);

    jest
      .mocked(readJSONFile)
      .mockResolvedValue([{ id: 2001, title: "JavaScript" }]);

    jest.mocked(readXMLFile).mockResolvedValue({
      data: {
        row: {
          OrderID: "5001",
          Type: "Puzzle",
        },
      },
    });
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("should successfully process all three files", async () => {
    // Arrange
    const csvPath = "src/data/cake orders.csv";
    const jsonPath = "src/data/book orders.json";
    const xmlPath = "src/data/toy orders.xml";

    // Act
    await main();

    // Assert
    expect(readCSVFile).toHaveBeenCalledWith(csvPath);
    expect(readJSONFile).toHaveBeenCalledWith(jsonPath);
    expect(readXMLFile).toHaveBeenCalledWith(xmlPath);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("should log successfully processed files", async () => {
    // Arrange
    const files = [
      "src/data/cake orders.csv",
      "src/data/book orders.json",
      "src/data/toy orders.xml",
    ];

    // Act
    await main();

    // Assert
    files.forEach((filePath) => {
      expect(logger.info).toHaveBeenCalledWith(`Processing file: ${filePath}`);

      expect(logger.info).toHaveBeenCalledWith(
        `Successfully processed: ${filePath}`,
      );
    });
  });

  it("should log the parsed data", async () => {
    // Arrange
    const data = [["1", "Chocolate", "25"]];

    jest.mocked(readCSVFile).mockResolvedValue(data);

    // Act
    await main();

    // Assert
    expect(logger.info).toHaveBeenCalledWith(JSON.stringify(data, null, 2));
  });

  it("should handle a CSV parser failure", async () => {
    // Arrange
    jest.mocked(readCSVFile).mockRejectedValue(new Error("CSV parsing failed"));

    // Act
    await main();

    // Assert
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining("CSV parsing failed"),
    );
  });

  it("should handle a JSON parser failure", async () => {
    // Arrange
    jest
      .mocked(readJSONFile)
      .mockRejectedValue(new Error("JSON parsing failed"));

    // Act
    await main();

    // Assert
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining("JSON parsing failed"),
    );
  });

  it("should handle an XML parser failure", async () => {
    // Arrange
    jest.mocked(readXMLFile).mockRejectedValue(new Error("XML parsing failed"));

    // Act
    await main();

    // Assert
    expect(logger.error).toHaveBeenCalledWith(
      expect.stringContaining("XML parsing failed"),
    );
  });

  it("should continue processing after a parser failure", async () => {
    // Arrange
    jest.mocked(readCSVFile).mockRejectedValue(new Error("CSV parsing failed"));

    // Act
    await main();

    // Assert
    expect(readJSONFile).toHaveBeenCalled();
    expect(readXMLFile).toHaveBeenCalled();

    expect(logger.info).toHaveBeenCalledWith(
      "Successfully processed: src/data/book orders.json",
    );

    expect(logger.info).toHaveBeenCalledWith(
      "Successfully processed: src/data/toy orders.xml",
    );
  });

  it("should set exit code to 1 when processing fails", async () => {
    // Arrange
    jest.mocked(readCSVFile).mockRejectedValue(new Error("Processing failed"));

    // Act
    await main();

    // Assert
    expect(process.exitCode).toBe(1);
  });

  it("should preserve exit code 0 when processing succeeds", async () => {
    // Arrange
    process.exitCode = 0;

    // Act
    await main();

    // Assert
    expect(process.exitCode).toBe(0);
  });
});
