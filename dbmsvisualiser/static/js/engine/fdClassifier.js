import { closure } from "./closure.js";

function isSubset(left, right) {
  return [...left].every(attribute => right.has(attribute));
}

function getPrimeAttributes(candidateKeys) {
  return new Set(candidateKeys.flatMap(key => [...key]));
}

function getRelationAttributes(fds, candidateKeys, suppliedAttributes) {
  if (suppliedAttributes) {
    return new Set(suppliedAttributes);
  }

  const attributes = new Set(candidateKeys.flatMap(key => [...key]));
  fds.forEach(fd => {
    fd.left.forEach(attribute => attributes.add(attribute));
    fd.right.forEach(attribute => attributes.add(attribute));
  });
  return attributes;
}

export function classifyFDs(
  fds,
  candidateKeys,
  suppliedAttributes,
  contextFDs = fds
) {
  const relationAttributes = getRelationAttributes(
    fds,
    candidateKeys,
    suppliedAttributes
  );
  const primeAttributes = getPrimeAttributes(candidateKeys);

  return fds.flatMap(fd =>
    [...fd.right].map(dependent => {
      const determined = closure(fd.left, contextFDs);
      const isImplied = determined.has(dependent);
      const localClosure = new Set(
        [...determined].filter(attribute => relationAttributes.has(attribute))
      );
      const isSuperkey = localClosure.size === relationAttributes.size;
      const isTrivial = fd.left.has(dependent);

      let isFull = true;
      for (const attribute of fd.left) {
        const reducedLeft = new Set(fd.left);
        reducedLeft.delete(attribute);
        if (closure(reducedLeft, contextFDs).has(dependent)) {
          isFull = false;
          break;
        }
      }

      const isPartial =
        !isTrivial &&
        (!isFull ||
          candidateKeys.some(
            key => fd.left.size < key.size && isSubset(fd.left, key)
          ));
      const isNonPrime = !primeAttributes.has(dependent);
      let type = "full";
      if (!isImplied) {
        type = "not-implied";
      } else if (isTrivial) {
        type = "trivial";
      } else if (isPartial) {
        type = "partial";
      } else if (!isSuperkey && isNonPrime) {
        type = "transitive";
      }

      return {
        left: new Set(fd.left),
        right: new Set([dependent]),
        type,
        isImplied,
        isTrivial,
        isFull,
        isSuperkey,
        isPrimeDependent: !isNonPrime,
        bcnfViolation:
          isImplied && !isSuperkey && !fd.left.has(dependent)
      };
    })
  );
}
