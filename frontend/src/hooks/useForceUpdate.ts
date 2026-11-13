import { useState, useCallback } from 'react';

export const useForceUpdate = (): () => void => {
  const [, setValue] = useState<number>(0);
  return useCallback(() => setValue(val => val + 1), []);
};