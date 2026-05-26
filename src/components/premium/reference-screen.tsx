import { cn } from "@/lib/utils";

export function ReferenceScreen({
  image,
  children,
  className,
}: {
  image: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative -mt-20 min-h-[calc(100vh-1.25rem)] overflow-hidden rounded-[1.55rem] bg-cover bg-center shadow-[0_28px_80px_rgba(77,61,47,0.16)]",
        className,
      )}
      style={{ backgroundImage: `url(${image})` }}
    >
      {children}
    </section>
  );
}
