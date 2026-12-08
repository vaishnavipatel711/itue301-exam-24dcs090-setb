// Global middleware: logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // 'finish' fires when the response has been sent,
  // so res.statusCode is the final status code here
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${ms} ms]`);
  });

  next(); // pass control to the next middleware
};

module.exports = requestLogger;