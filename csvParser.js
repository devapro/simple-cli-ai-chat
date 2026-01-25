const fs = require('fs');
const path = require('path');

/**
 * CSV Parser Module
 * Handles reading and parsing CSV files with various delimiters and encodings
 */

class CSVParser {
  constructor() {
    this.supportedEncodings = ['utf8', 'utf16le', 'ascii', 'latin1'];
    this.supportedDelimiters = [',', ';', '\t', '|'];
  }

  /**
   * Detect the delimiter used in a CSV file
   */
  detectDelimiter(sample) {
    const counts = {};
    this.supportedDelimiters.forEach(delim => {
      const lines = sample.split('\n').slice(0, 5);
      const avgCount = lines.reduce((sum, line) => {
        return sum + (line.split(delim).length - 1);
      }, 0) / lines.length;
      counts[delim] = avgCount;
    });

    // Return delimiter with highest average count
    return Object.keys(counts).reduce((a, b) =>
      counts[a] > counts[b] ? a : b
    );
  }

  /**
   * Parse a CSV line, handling quoted values
   */
  parseLine(line, delimiter) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  /**
   * Read and parse a CSV file
   */
  parseFile(filePath, options = {}) {
    try {
      // Try different encodings if not specified
      let content;
      const encoding = options.encoding || 'utf8';

      try {
        content = fs.readFileSync(filePath, encoding);
      } catch (err) {
        // Try alternative encoding
        content = fs.readFileSync(filePath, 'latin1');
      }

      // Detect delimiter if not specified
      const delimiter = options.delimiter || this.detectDelimiter(content);

      // Split into lines
      const lines = content.split(/\r?\n/).filter(line => line.trim());

      if (lines.length === 0) {
        throw new Error('Empty file');
      }

      // Parse header
      const hasHeader = options.hasHeader !== false; // Default true
      const headers = hasHeader
        ? this.parseLine(lines[0], delimiter)
        : Array.from({ length: this.parseLine(lines[0], delimiter).length },
            (_, i) => `column_${i}`);

      // Parse data rows
      const startIndex = hasHeader ? 1 : 0;
      const rows = lines.slice(startIndex).map((line, index) => {
        const values = this.parseLine(line, delimiter);
        const row = {};

        headers.forEach((header, i) => {
          row[header] = values[i] || null;
        });

        return row;
      });

      return {
        headers,
        rows,
        metadata: {
          fileName: path.basename(filePath),
          filePath,
          rowCount: rows.length,
          columnCount: headers.length,
          delimiter,
          encoding
        }
      };

    } catch (error) {
      throw new Error(`Failed to parse CSV file: ${error.message}`);
    }
  }

  /**
   * Read all CSV files from a directory
   */
  parseDirectory(dirPath) {
    try {
      const files = fs.readdirSync(dirPath);
      const csvFiles = files.filter(file =>
        file.toLowerCase().endsWith('.csv')
      );

      const results = {};

      for (const file of csvFiles) {
        const filePath = path.join(dirPath, file);
        try {
          results[file] = this.parseFile(filePath);
        } catch (error) {
          console.error(`Error parsing ${file}: ${error.message}`);
        }
      }

      return results;
    } catch (error) {
      throw new Error(`Failed to read directory: ${error.message}`);
    }
  }

  /**
   * Validate CSV data structure
   */
  validate(parsedData) {
    const errors = [];
    const warnings = [];

    // Check for empty dataset
    if (parsedData.rows.length === 0) {
      errors.push('No data rows found');
    }

    // Check for inconsistent column counts
    parsedData.rows.forEach((row, index) => {
      const columnCount = Object.keys(row).length;
      if (columnCount !== parsedData.headers.length) {
        warnings.push(`Row ${index + 1} has inconsistent column count`);
      }
    });

    // Check for missing values
    const missingValueCounts = {};
    parsedData.headers.forEach(header => {
      const missing = parsedData.rows.filter(row =>
        row[header] === null || row[header] === ''
      ).length;

      if (missing > 0) {
        missingValueCounts[header] = missing;
      }
    });

    if (Object.keys(missingValueCounts).length > 0) {
      warnings.push(`Missing values detected: ${JSON.stringify(missingValueCounts)}`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }
}

module.exports = CSVParser;
