const dateFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export function formatArticleDate(date: string) {
  return dateFormat.format(new Date(date));
}
