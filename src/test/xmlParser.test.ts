import { describe, it, expect, jest, afterEach } from "@jest/globals";

import { promises as fs } from "fs";
import { readXMLFile, writeXMLFile } from "../parsers/xmlParser";

describe("XML Parser", () => {
  // Restore mocked functions after each test
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("readXMLFile", () => {
    it("should read a valid XML file", async () => {
      // Arrange
      const filePath = "test.xml";

      const xmlContent = `
        <toy>
          <OrderID>5001</OrderID>
          <Type>Plush Toy</Type>
          <Price>25</Price>
        </toy>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        toy: {
          OrderID: "5001",
          Type: "Plush Toy",
          Price: "25",
        },
      };

      // Act
      const result = await readXMLFile(filePath);

      // Assert
      expect(result).toEqual(expected);
      expect(fs.readFile).toHaveBeenCalledWith(filePath, "utf-8");
    });

    it("should read multiple XML records", async () => {
      // Arrange
      const xmlContent = `
        <data>
          <row>
            <OrderID>5001</OrderID>
            <Type>Plush Toy</Type>
          </row>
          <row>
            <OrderID>5002</OrderID>
            <Type>Puzzle</Type>
          </row>
        </data>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        data: {
          row: [
            { OrderID: "5001", Type: "Plush Toy" },
            { OrderID: "5002", Type: "Puzzle" },
          ],
        },
      };

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should read a single XML record", async () => {
      // Arrange
      const xmlContent = `
        <data>
          <row>
            <OrderID>5001</OrderID>
            <Type>Plush Toy</Type>
          </row>
        </data>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        data: {
          row: {
            OrderID: "5001",
            Type: "Plush Toy",
          },
        },
      };

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should read nested XML elements", async () => {
      // Arrange
      const xmlContent = `
        <order>
          <toy>
            <details>
              <Brand>FunTime</Brand>
              <Material>Fabric</Material>
            </details>
            <Price>25</Price>
          </toy>
        </order>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        order: {
          toy: {
            details: {
              Brand: "FunTime",
              Material: "Fabric",
            },
            Price: "25",
          },
        },
      };

      // Act
      const result = await readXMLFile("nested.xml");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should preserve XML attributes", async () => {
      // Arrange
      const xmlContent = `
        <toy id="5001" category="educational">
          <Type>Puzzle</Type>
        </toy>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        toy: {
          Type: "Puzzle",
          "@_id": "5001",
          "@_category": "educational",
        },
      };

      // Act
      const result = await readXMLFile("attributes.xml");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should preserve numeric and boolean values as strings", async () => {
      // Arrange
      const xmlContent = `
        <toy>
          <Price>25</Price>
          <Quantity>10</Quantity>
          <Educational>true</Educational>
          <BatteryRequired>false</BatteryRequired>
        </toy>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      const expected = {
        toy: {
          Price: "25",
          Quantity: "10",
          Educational: "true",
          BatteryRequired: "false",
        },
      };

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual(expected);
    });

    it("should trim unnecessary whitespace", async () => {
      // Arrange
      const xmlContent = `
        <toy>
          <Type>   Plush Toy   </Type>
          <Price>   25   </Price>
        </toy>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual({
        toy: {
          Type: "Plush Toy",
          Price: "25",
        },
      });
    });

    it("should read empty XML elements", async () => {
      // Arrange
      const xmlContent = "<toy><Description></Description></toy>";

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual({
        toy: {
          Description: "",
        },
      });
    });

    it("should decode XML special characters", async () => {
      // Arrange
      const xmlContent = `
        <toy>
          <Name>Arts &amp; Crafts</Name>
          <Description>Price &lt; 50</Description>
        </toy>
      `;

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      // Act
      const result = await readXMLFile("test.xml");

      // Assert
      expect(result).toEqual({
        toy: {
          Name: "Arts & Crafts",
          Description: "Price < 50",
        },
      });
    });

    it("should throw an error for an empty XML file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockResolvedValue("");

      // Act
      const result = readXMLFile("empty.xml");

      // Assert
      await expect(result).rejects.toThrow("Error reading XML file");
    });

    it("should throw an error for malformed XML", async () => {
      // Arrange
      const xmlContent = "<toy><Type>Puzzle</toy>";

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      // Act
      const result = readXMLFile("invalid.xml");

      // Assert
      await expect(result).rejects.toThrow("Error reading XML file");
    });

    it("should throw an error for an unclosed XML element", async () => {
      // Arrange
      const xmlContent = "<toy><Type>Puzzle</Type>";

      jest.spyOn(fs, "readFile").mockResolvedValue(xmlContent);

      // Act
      const result = readXMLFile("invalid.xml");

      // Assert
      await expect(result).rejects.toThrow("Error reading XML file");
    });

    it("should throw an error for a nonexistent XML file", async () => {
      // Arrange
      jest.spyOn(fs, "readFile").mockRejectedValue(new Error("File not found"));

      // Act
      const result = readXMLFile("missing.xml");

      // Assert
      await expect(result).rejects.toThrow("Error reading XML file");
    });
  });

  describe("writeXMLFile", () => {
    it("should write valid XML data", async () => {
      // Arrange
      const filePath = "output.xml";

      const data = {
        toy: {
          OrderID: "5001",
          Type: "Plush Toy",
          Price: "25",
        },
      };

      const expected =
        "<toy>\n" +
        "  <OrderID>5001</OrderID>\n" +
        "  <Type>Plush Toy</Type>\n" +
        "  <Price>25</Price>\n" +
        "</toy>\n";

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeXMLFile(filePath, data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledTimes(1);
      expect(fs.writeFile).toHaveBeenCalledWith(filePath, expected, "utf-8");
    });

    it("should write multiple XML records", async () => {
      // Arrange
      const data = {
        data: {
          row: [
            { OrderID: "5001", Type: "Plush Toy" },
            { OrderID: "5002", Type: "Puzzle" },
          ],
        },
      };

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeXMLFile("output.xml", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "output.xml",
        expect.stringContaining("<OrderID>5001</OrderID>"),
        "utf-8",
      );

      expect(fs.writeFile).toHaveBeenCalledWith(
        "output.xml",
        expect.stringContaining("<OrderID>5002</OrderID>"),
        "utf-8",
      );
    });

    it("should write nested XML elements", async () => {
      // Arrange
      const data = {
        order: {
          toy: {
            details: {
              Brand: "FunTime",
              Material: "Fabric",
            },
          },
        },
      };

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeXMLFile("nested.xml", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "nested.xml",
        expect.stringContaining("<details>"),
        "utf-8",
      );

      expect(fs.writeFile).toHaveBeenCalledWith(
        "nested.xml",
        expect.stringContaining("<Brand>FunTime</Brand>"),
        "utf-8",
      );
    });

    it("should write XML attributes", async () => {
      // Arrange
      const data = {
        toy: {
          "@_id": "5001",
          Type: "Puzzle",
        },
      };

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeXMLFile("attributes.xml", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "attributes.xml",
        expect.stringContaining('<toy id="5001">'),
        "utf-8",
      );
    });

    it("should escape XML special characters", async () => {
      // Arrange
      const data = {
        toy: {
          Name: "Arts & Crafts",
          Description: "Price < 50",
        },
      };

      jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      await writeXMLFile("output.xml", data);

      // Assert
      expect(fs.writeFile).toHaveBeenCalledWith(
        "output.xml",
        expect.stringContaining("Arts &amp; Crafts"),
        "utf-8",
      );

      expect(fs.writeFile).toHaveBeenCalledWith(
        "output.xml",
        expect.stringContaining("Price &lt; 50"),
        "utf-8",
      );
    });

    it("should throw an error when writing empty XML data", async () => {
      // Arrange
      const writeSpy = jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      const result = writeXMLFile("empty.xml", {});

      // Assert
      await expect(result).rejects.toThrow("Error writing XML file");
      expect(writeSpy).not.toHaveBeenCalled();
    });

    it("should reject invalid XML element names", async () => {
      // Arrange
      const data = {
        "123invalid": "Puzzle",
      };

      const writeSpy = jest.spyOn(fs, "writeFile").mockResolvedValue(undefined);

      // Act
      const result = writeXMLFile("invalid.xml", data);

      // Assert
      await expect(result).rejects.toThrow("Error writing XML file");
      expect(writeSpy).not.toHaveBeenCalled();
    });

    it("should throw an error when writing an XML file fails", async () => {
      // Arrange
      const data = {
        toy: {
          Type: "Puzzle",
        },
      };

      jest
        .spyOn(fs, "writeFile")
        .mockRejectedValue(new Error("Permission denied"));

      // Act
      const result = writeXMLFile("output.xml", data);

      // Assert
      await expect(result).rejects.toThrow("Error writing XML file");
    });
  });
});
