export function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`text-xs ${s <= rating ? "star-filled" : "star-empty"}`}>★</span>
      ))}
    </div>
  );
}
