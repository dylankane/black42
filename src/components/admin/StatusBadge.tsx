type Props = {
  status: string;
};

const styles: Record<string, string> = {
  new: "border-white/40 text-white/70",
  contacted: "border-white/20 text-white/50",
  qualified: "border-white/60 text-white/90",
  rejected: "border-white/10 text-white/30",
};

export default function StatusBadge({ status }: Props) {
  return (
    <span
      className={`inline-block border rounded-full px-2.5 py-0.5 text-[10px] tracking-widest uppercase ${
        styles[status] || styles.new
      }`}
    >
      {status}
    </span>
  );
}
