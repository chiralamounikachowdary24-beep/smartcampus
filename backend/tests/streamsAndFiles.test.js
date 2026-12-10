const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { Writable } = require('stream');
const { streamRowsToCsv } = require('../streams/csvReportStream');
const { runAllStreamTypesDemo } = require('../streams/streamDemo');
const { inspectFileHeaderWithCallback, getFileStatsAsync } = require('../services/documentService');

const TEMP_FILE = path.resolve(__dirname, 'temp-buffer-test.txt');

test('Module 6 & 7: File Operations, Buffers, and Node.js Streams', async (t) => {
  fs.writeFileSync(TEMP_FILE, 'CampusConnect-Buffer-Check', 'utf8');

  t.after(() => {
    if (fs.existsSync(TEMP_FILE)) {
      fs.unlinkSync(TEMP_FILE);
    }
  });

  await t.test('reads file header into Buffer using callback-based fs.read', async () => {
    const info = await inspectFileHeaderWithCallback(TEMP_FILE, 13);
    assert.equal(info.bytesRead, 13);
    assert.equal(info.utf8Preview, 'CampusConnect');
  });

  await t.test('reads file metadata using Promise/async-await fs.promises.stat', async () => {
    const stats = await getFileStatsAsync(TEMP_FILE);
    assert.equal(stats.sizeBytes, 26);
  });

  await t.test('streams database rows to CSV using Readable -> CsvTransformStream -> Writable', async () => {
    const rows = [
      { id: 1, name: 'Aarav, Patel', dept: 'CSE' },
      { id: 2, name: 'Diya "Dev"', dept: 'ECE' },
    ];
    const columns = [
      { header: 'ID', key: 'id' },
      { header: 'Name', key: 'name' },
      { header: 'Department', key: 'dept' },
    ];

    const chunks = [];
    const writable = new Writable({
      write(chunk, _enc, cb) {
        chunks.push(chunk);
        cb();
      },
    });

    await streamRowsToCsv(rows, columns, writable);
    const csvOutput = Buffer.concat(chunks).toString('utf8');

    assert.match(csvOutput, /^ID,Name,Department\n/);
    assert.match(csvOutput, /"Aarav, Patel",CSE/);
    assert.match(csvOutput, /"Diya ""Dev""",ECE/);
  });

  await t.test('demonstrates Readable, Transform, Duplex, and Writable streams in pipeline', async () => {
    const result = await runAllStreamTypesDemo(['hello', 'streams']);
    assert.deepEqual(result.streamTypesDemonstrated, ['Readable', 'Transform', 'Duplex', 'Writable']);
    assert.deepEqual(result.outputLines, ['[AUDITED] HELLO', '[AUDITED] STREAMS']);
    assert.ok(result.totalBytesProcessed > 0);
  });
});
