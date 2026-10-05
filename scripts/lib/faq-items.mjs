// FAQ extraction shared by the web-content renderer and its test.
//
// A source file may declare its FAQ as flat `payload.items`, as `faq-list` blocks
// inside `payload.sections`, or both. `content` already carries those blocks for
// the visible page, so a page whose `faq` object has no questions of its own
// (just a `key`) takes them from `content` instead of keeping a second copy of the
// same Q&A text in the file.

export function collectFaqItems(faq) {
  const directItems = Array.isArray(faq?.payload?.items) ? faq.payload.items : [];
  const sectionItems = Array.isArray(faq?.payload?.sections)
    ? faq.payload.sections.flatMap((section) =>
        Array.isArray(section?.blocks)
          ? section.blocks.flatMap((block) =>
              block?.role === "faq-list" && Array.isArray(block.items) ? block.items : []
            )
          : []
      )
    : [];

  return [...directItems, ...sectionItems]
    .filter((item) => item?.question && item?.answer)
    .map((item) => ({
      question: String(item.question),
      answer: String(item.answer),
    }));
}

export function normalizeFaqForOutput(faq, content) {
  if (!faq) {
    return null;
  }
  let items = collectFaqItems(faq);
  if (items.length === 0) {
    items = collectFaqItems({ payload: content?.payload });
  }
  if (items.length === 0) {
    return null;
  }
  return {
    ...faq,
    payload: { items },
  };
}
