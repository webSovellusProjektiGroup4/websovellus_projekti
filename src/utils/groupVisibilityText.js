
function groupVisibilityText(visibility) {
  if (visibility === 'public') {
    return 'Julkinen'
  } else if (visibility === 'private') {
    return 'Yksityinen'
  } else {
    return visibility
  }
}

export default groupVisibilityText