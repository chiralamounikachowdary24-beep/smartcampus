const { Readable, Transform, pipeline } = require('stream');
const { promisify } = require('util');

const pipelineAsync = promisify(pipeline);

/**
 * Escapes a single CSV cell value according to RFC 4180.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Module 7: Custom Transform Stream
 * Converts an object stream of database rows into UTF-8 CSV Buffers
 * one row at a time, avoiding loading large report files into memory.
 */
class CsvTransformStream extends Transform {
  constructor(columns) {
    super({ writableObjectMode: true });
    this.columns = columns;
    this.headerSent = false;
  }

  _transform(row, _encoding, callback) {
    try {
      let output = '';
      if (!this.headerSent) {
        output += `${this.columns.map((c) => escapeCsvCell(c.header)).join(',')}\n`;
        this.headerSent = true;
      }

      const line = this.columns.map((c) => escapeCsvCell(row[c.key])).join(',');
      output += `${line}\n`;

      // Convert string to Buffer explicitly to demonstrate Buffer management
      callback(null, Buffer.from(output, 'utf8'));
    } catch (err) {
      callback(err);
    }
  }

  _flush(callback) {
    if (!this.headerSent) {
      const headerOnly = `${this.columns.map((c) => escapeCsvCell(c.header)).join(',')}\n`;
      this.push(Buffer.from(headerOnly, 'utf8'));
    }
    callback();
  }
}

/**
 * Pipes an array/iterable of rows through Readable -> CsvTransformStream -> Writable destination
 * using Node.js `stream.pipeline` for automatic backpressure and error handling.
 */
async function streamRowsToCsv(rows, columns, writableStream) {
  const readable = Readable.from(rows, { objectMode: true });
  const csvTransform = new CsvTransformStream(columns);
  await pipelineAsync(readable, csvTransform, writableStream);
}

module.exports = {
  CsvTransformStream,
  streamRowsToCsv,
  escapeCsvCell,
};
