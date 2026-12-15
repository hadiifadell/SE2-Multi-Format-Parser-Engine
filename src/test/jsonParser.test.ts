import { describe, it, expect, jest, afterEach } from "@jest/globals";

import { promises as fs } from "fs";
import { readJSONFile, writeJSONFile } from "../parsers/jsonParser";

describe("JSON Parser", () => {
  // Restore mocked functions after each test
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("readJSONFile", () => {
    it("should read a valid JSON object", async () => {
      // Arrange
      const filePath = "test.json";
      const expected = {
        id: 1,
        title: "Software Engineering",
        price: 25,
      };

      jest.spyOn(fs, "readFile").mockResolvedValue(JSON.stringify(expected));

      // Act
      const result = await readJSONFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(fs.readFile).toHaveBeenCalledWith(filePath, "utf-8");
    });

    it("should read a valid JSON array", async () => {
      // Arrange
      const expected = [
        { id: 1, title: "JavaScript" },
        { id: 2, title: "TypeScript" },
      ];

      jest.spyOn(fs, "readFile").mockResolvedValue(JSON.stringify(expected));

      // Act
      const result = await readJSONFile("test.json");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should support all JSON data types", async () => {
      // Arrange
      const expected = {
        title: "JavaScript",
        price: 25.5,
        available: true,
        discontinued: false,
        quantity: 10,
        authors: ["Author One", "Author Two"],
        description: null,
        publisher: {
          name: "Tech Books",
        },
      };

      jest.spyOn(fs, "readFile").mockResolvedValue(JSON.stringify(expected));

      // Act
      const result = await readJSONFile("test.json");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should read nested JSON structures", async () => {
      // Arrange
      const expected = {
        order: {
          id: 2001,
          books: [
            {
              title: "JavaScript",
              details: {
                price: 30,
                quantity: 2,
              },
            },
          ],
        },
      };

      jest.spyOn(fs, "readFile").mockResolvedValue(JSON.stringify(expected));

      // Act
      const result = await readJSONFile("nested.json");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should read an empty JSON object", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("{}");

      // Act
      const result = await readJSONFile("empty.json");

      // Assert
      expect(result).toEqual({});
    });

    it("should read an empty JSON array", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("[]");

      // Act
      const result = await readJSONFile("empty.json");

      // Assert
      expect(result).toEqual([]);
    });

    it.each([
      ['"JavaScript"', "JavaScript"],
      ["25", 25],
      ["true", true],
      ["false", false],
      ["null", null],
    ])("should read the JSON primitive %s", async (content, expected) => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue(content as string);

      // Act
      const result = await readJSONFile("primitive.json");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should throw an error for an empty JSON file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("");

      // Act
      const result = readJSONFile("empty.json");

      // Assert
      await expect(result).rejects.toThrow("Error reading JSON file");
    });

    it("should throw an error for malformed JSON", async () => {
      // Arrange
      const invalidJSON = '{"id": 1, "title": }';

      jest.spyOn(fs, "readFile").mockResolvedValue(invalidJSON);

      // Act
      const result = readJSONFile("invalid.json");

      // Assert
      await expect(result).rejects.toThrow("Error reading JSON file");
    });

    it("should throw an error for a nonexistent JSON file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockRejectedValue(new Error("File not found"));

      // Act
      const result = readJSONFile("missing.json");

      // Assert
      await expect(result).rejects.toThrow("Error reading JSON file");
    });
  });

  describe("writeJSONFile", () => {
    it("should write a valid JSON object", async () => {
      // Arrange
      const filePath = "output.json";
      const data = {
        id: 1,
        title: "JavaScript",
        price: 25,
      };

      const expected = JSON.stringify(data, null, 2);

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile(filePath, data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledTimes(1);
      expect(fs.writeFile).toHaveBeenCalledWith(filePath, expected, "utf-8");
    });

    it("should write a valid JSON array", async () => {
      // Arrange
      const data = [
        { id: 1, title: "JavaScript" },
        { id: 2, title: "TypeScript" },
      ];

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile("output.json", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "output.json",
        JSON.stringify(data, null, 2),
        "utf-8",
      );
    });

    it("should write nested JSON structures", async () => {
      // Arrange
      const data = {
        order: {
          id: 2001,
          books: [
            {
              title: "JavaScript",
              price: 30,
              available: true,
            },
          ],
        },
      };

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile("nested.json", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "nested.json",
        JSON.stringify(data, null, 2),
        "utf-8",
      );
    });

    it("should write an empty JSON object", async () => {
      // Arrange
      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile("empty.json", {});

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith("empty.json", "{}", "utf-8");
    });

    it("should write an empty JSON array", async () => {
      // Arrange
      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile("empty.json", []);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith("empty.json", "[]", "utf-8");
    });

    it("should write a null JSON value", async () => {
      // Arrange
      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeJSONFile("null.json", null);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith("null.json", "null", "utf-8");
    });

    it("should throw an error for undefined data", async () => {
      // Arrange
      const writeSpy = jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      const result = writeJSONFile("invalid.json", undefined);

      // Assert
      await expect(result).rejects.toThrow("Data cannot be serialized to JSON");

      expect(writeSpy).not.toHaveBeenCalled();
    });

    it("should throw an error for circular references", async () => {
      // Arrange
      const data: { self?: unknown } = {};
      data.self = data;

      const writeSpy = jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      const result = writeJSONFile("invalid.json", data);

      // Assert
      await expect(result).rejects.toThrow("Error writing JSON file");
      expect(writeSpy).not.toHaveBeenCalled();
    });

    it("should throw an error when writing a JSON file fails", async () => {
      // Arrange
      const data = { id: 1, title: "JavaScript" };

      jest
        .spyOn(fs, "writeFile")
        .mockRejectedValue(new Error("Permission denied"));

      // Act
      const result = writeJSONFile("output.json", data);

      // Assert
      await expect(result).rejects.toThrow("Error writing JSON file");
    });
  });
});
