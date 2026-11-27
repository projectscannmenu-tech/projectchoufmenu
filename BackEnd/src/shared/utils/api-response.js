export function sendSuccess(res, { message = 'Operation successful', data = {}, statusCode = 200 } = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

