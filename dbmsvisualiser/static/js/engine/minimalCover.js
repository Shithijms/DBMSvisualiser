function splitRHS(fds) {
  const result = [];

  for (const fd of fds) {
    for (const attr of fd.right) {
      result.push({
        left: new Set(fd.left),
        right: new Set([attr])
      });
    }
  }

  return result;
}

import { closure } from "./closure.js";

function removeExtraneousLHS(fds) {
  return fds.map(fd => {
    const newLeft = new Set(fd.left);

    for (const attr of fd.left) {
      const testLeft = new Set(newLeft);
      testLeft.delete(attr);

      const cls = closure(testLeft, fds);

      if (cls.has([...fd.right][0])) {
        newLeft.delete(attr);
      }
    }

    return {
      left: newLeft,
      right: fd.right
    };
  });
}

function removeRedundantFDs(fds) {
  const result = [...fds]; 
  for (let i = result.length - 1; i >= 0; i--) {
    const fd = result[i];
    const tempFDs = result.filter((_, index) => index !== i);
    const cls = closure(fd.left, tempFDs);
    if (cls.has([...fd.right][0])) {
      result.splice(i, 1); 
    }
  }
  
  return result;
}

export function minimalCover(fds) {
  let result = splitRHS(fds);
  result = removeExtraneousLHS(result);
  result = removeRedundantFDs(result);
  return result;
}