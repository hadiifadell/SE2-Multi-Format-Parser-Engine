import { describe, it, expect, jest, afterEach } from "@jest/globals";

import { promises as fs } from "fs";
import { readCSVFile, writeCSVFile } from "../parsers/csvParser";

describe("CSV Parser", () => {
  // Restore mocked functions after each test
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("readCSVFile", () => {
    it("should read a CSV file with headers", async () => {
      // Arrange
      const filePath = "test.csv";
      const csvContent = "id,Flavor,Price\n1,Chocolate,25\n2,Vanilla,30";

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      const expected = [
        ["id", "Flavor", "Price"],
        ["1", "Chocolate", "25"],
        ["2", "Vanilla", "30"],
      ];

      // Act
      const result = await readCSVFile(filePath, true);

      // Assert
      expect(result).toEqual(expected);
      expect(fs.readFile).toHaveBeenCalledWith(filePath, "utf-8");
    });

    it("should read a CSV file without headers", async () => {
      // Arrange
      const filePath = "test.csv";
      const csvContent = "id,Flavor,Price\n1,Chocolate,25\n2,Vanilla,30";

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      const expected = [
        ["1", "Chocolate", "25"],
        ["2", "Vanilla", "30"],
      ];

      // Act
      const result = await readCSVFile(filePath);

      // Assert
      expect(result).toEqual(expected);
    });

    it("should return an empty array for an empty CSV file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("");

      // Act
      const result = await readCSVFile("empty.csv");

      // Assert
      expect(result).toEqual([]);
    });

    it("should trim unnecessary whitespace", async () => {
      // Arrange
      const csvContent = "id,Flavor\n 1 , Chocolate \n 2 , Vanilla ";

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      const expected = [
        ["1", "Chocolate"],
        ["2", "Vanilla"],
      ];

      // Act
      const result = await readCSVFile("test.csv");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should skip empty lines", async () => {
      // Arrange
      const csvContent = "id,Flavor\n\n1,Chocolate\n\n2,Vanilla\n";

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      const expected = [
        ["1", "Chocolate"],
        ["2", "Vanilla"],
      ];

      // Act
      const result = await readCSVFile("test.csv");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should throw an error for a nonexistent CSV file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockRejectedValue(new Error("File not found"));

      // Act
      const result = readCSVFile("missing.csv");

      // Assert
      await expect(result).rejects.toThrow("Error reading CSV file");
    });

    it("should throw an error for malformed CSV content", async () => {
      // Arrange
      const csvContent = 'id,Flavor\n1,"Chocolate';

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      // Act
      const result = readCSVFile("invalid.csv");

      // Assert
      await expect(result).rejects.toThrow("Error reading CSV file");
    });

    it("should throw an error for inconsistent column counts", async () => {
      // Arrange
      const csvContent = "id,Flavor,Price\n1,Chocolate";

      jest.spyOn(fs, "readFile").mockResolvedValue(csvContent);

      // Act
      const result = readCSVFile("invalid.csv");

      // Assert
      await expect(result).rejects.toThrow("Error reading CSV file");
    });

    it("should return an empty array when only headers exist", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("id,Flavor,Price");

      // Act
      const result = await readCSVFile("headers.csv");

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("writeCSVFile", () => {
    it("should write valid data to a CSV file", async () => {
      // Arrange
      const filePath = "output.csv";

      const data = [
        ["id", "Flavor", "Price"],
        ["1", "Chocolate", "25"],
        ["2", "Vanilla", "30"],
      ];

      const expected = "id,Flavor,Price\n1,Chocolate,25\n2,Vanilla,30\n";

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeCSVFile(filePath, data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledTimes(1);
      expect(fs.writeFile).toHaveBeenCalledWith(filePath, expected, "utf-8");
    });

    it("should write an empty CSV file for empty data", async () => {
      // Arrange
      const filePath = "empty.csv";
      const data: string[][] = [];

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeCSVFile(filePath, data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(filePath, "", "utf-8");
    });

    it("should correctly escape values containing commas", async () => {
      // Arrange
      const filePath = "output.csv";

      const data = [
        ["id", "Flavor"],
        ["1", "Chocolate, Vanilla"],
      ];

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeCSVFile(filePath, data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        filePath,
        'id,Flavor\n1,"Chocolate, Vanilla"\n',
        "utf-8",
      );
    });

    it("should throw an error when writing a CSV file fails", async () => {
      // Arrange
      const data = [
        ["id", "Flavor"],
        ["1", "Chocolate"],
      ];

      jest
        .spyOn(fs, "writeFile")
        .mockRejectedValue(new Error("Permission denied"));

      // Act
      const result = writeCSVFile("output.csv", data);

      // Assert
      await expect(result).rejects.toThrow("Error writing CSV file");
    });
  });
});
