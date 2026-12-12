export function getAttributeSubsets(attributes, includeEmpty = false) {
  const values = [...attributes];
  const subsets = [];

  function visit(index, current) {
    if (index === values.length) {
      if (includeEmpty || current.size > 0) {
        subsets.push(new Set(current));
      }
      return;
    }

    visit(index + 1, current);
    current.add(values[index]);
    visit(index + 1, current);
    current.delete(values[index]);
  }

  visit(0, new Set());
  return subsets.sort((a, b) => a.size - b.size);
}
