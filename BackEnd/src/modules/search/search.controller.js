import { searchService } from './search.service.js';

export async function search(req, res, next) {
  try {
    const data = await searchService.search(
      req.params.establishmentId,
      String(req.query.q ?? '').trim(),
    );
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}