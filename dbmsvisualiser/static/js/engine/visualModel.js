export function createStep({
  stage,
  relationAttrs,
  violatingFD,
  resultRelations
}) {
  return {
    stage,
    relationAttrs: [...relationAttrs],
    violatingFD: {
      left: [...violatingFD.left],
      right: [...violatingFD.right]
    },
    resultRelations: resultRelations.map(relation => ({
      attributes: [...relation.attributes]
    }))
  };
}
