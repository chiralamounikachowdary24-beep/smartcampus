const { Readable, Writable, Duplex, Transform, pipeline } = require('stream');
const { promisify } = require('util');

const pipelineAsync = promisify(pipeline);

/**
 * Module 7 Demonstration:
 * Showcases all 4 core Node.js stream types:
 * 1. Readable Stream
 * 2. Transform Stream
 * 3. Duplex Stream
 * 4. Writable Stream
 * plus Buffer management and pipeline error handling.
 */
async function runAllStreamTypesDemo(sampleLines = ['campusconnect', 'nodejs-streams', 'express-api']) {
  // 1. Readable Stream
  const readable = Readable.from(sampleLines.map((line) => `${line}\n`));

  // 2. Transform Stream (uppercases each Buffer chunk)
  const uppercaseTransform = new Transform({
    transform(chunk, _encoding, callback) {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      const transformed = buf.toString('utf8').toUpperCase();
      callback(null, Buffer.from(transformed, 'utf8'));
    },
  });

  // 3. Duplex Stream (echoes & annotates chunks passing through)
  const auditDuplex = new Duplex({
    read() {},
    write(chunk, _encoding, callback) {
      const text = chunk.toString('utf8').trim();
      if (text) {
        this.push(`[AUDITED] ${text}\n`);
      }
      callback();
    },
    final(callback) {
      this.push(null);
      callback();
    },
  });

  // 4. Writable Stream (collects chunks into an array of Buffers)
  const collectedBuffers = [];
  const collectorWritable = new Writable({
    write(chunk, _encoding, callback) {
      collectedBuffers.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      callback();
    },
  });

  await pipelineAsync(readable, uppercaseTransform, auditDuplex, collectorWritable);

  const combinedBuffer = Buffer.concat(collectedBuffers);
  return {
    streamTypesDemonstrated: ['Readable', 'Transform', 'Duplex', 'Writable'],
    totalBytesProcessed: combinedBuffer.byteLength,
    outputLines: combinedBuffer.toString('utf8').trim().split('\n'),
  };
}

module.exports = {
  runAllStreamTypesDemo,
};
