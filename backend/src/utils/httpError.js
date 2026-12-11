class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
  }
}

function badRequest(message) {
  return new HttpError(400, message);
}

function respondError(res, err, fallback = "Something went wrong. Try again.") {
  const status = Number(err.statusCode) || 500;
  const message =
    err instanceof HttpError && err.message ? err.message : status >= 500 ? fallback : err.message || fallback;

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    message,
    error: message,
  });
}

module.exports = {
  HttpError,
  badRequest,
  respondError,
};
