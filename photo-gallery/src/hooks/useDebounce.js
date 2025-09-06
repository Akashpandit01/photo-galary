import { useEffect, useState } from "react";
export default function useDebounce(value, delay = 350) {
  const [val, setVal] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setVal(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return val;
}
