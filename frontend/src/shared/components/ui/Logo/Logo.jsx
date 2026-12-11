export default function Logo({ size = "md" }) {
  const mark = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const text = size === "sm" ? "text-[17px]" : "text-xl";

  return (
    <div className="flex items-center gap-2 text-ink">
      <img src="/walfi.svg" alt="" className={`${mark} rounded-lg`} />
      <span className={`${text} font-semibold tracking-tight`}>
        wal<span className="text-accent">fi</span>
      </span>
    </div>
  );
}
