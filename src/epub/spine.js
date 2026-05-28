export function getChapterContent(book, index) {
  const item = book.spine[index]
  if (!item) return null

  const bytes = book.files[item.href]
  if (!bytes) return null

  return {
    text: new TextDecoder('utf-8').decode(bytes),
    item,
    index,
  }
}

export function getChapterCount(book) {
  return book.spine.length
}
