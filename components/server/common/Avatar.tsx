type AvatarProps = {
  name: string;
  accent?: "blue" | "red";
};

export function Avatar({ name, accent = "blue" }: AvatarProps) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return <span className={`thread-avatar ${accent === "red" ? "thread-avatar-alt" : ""}`}>{initials}</span>;
}
