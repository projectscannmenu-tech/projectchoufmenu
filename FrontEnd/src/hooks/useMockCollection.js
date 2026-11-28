import { useEffect, useState } from 'react';
import { readMockCollection, writeMockCollection } from '../services/mock/mockRepository.js';

export default function useMockCollection(key, seed) {
  const [items, setItems] = useState(() => readMockCollection(key, seed));

  useEffect(() => {
    writeMockCollection(key, items);
  }, [items, key]);

  return [items, setItems];
}
