import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export const FLOW_TITLE_ID = "flow-title";

const STEPS = ["Content", "Outline", "Slides"];

const backButton =
  "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-neutral-400 transition-[color,background-color,scale] duration-150 hover:bg-neutral-900 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 active:scale-[0.97]";

export function FlowHeader({
  step,
  title,
  backHref,
  onBack,
  aside,
  className,
}: {
  step: number;
  title: string;
  backHref?: string;
  onBack?: () => void;
  aside?: React.ReactNode;
  className?: string;
}) {
  const icon = <ArrowLeft className="size-4" />;

  return (
    <header className={cn("mx-auto w-full max-w-5xl px-6 pt-6", className)}>
      <div className="grid h-9 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="-ml-2.5">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className={backButton}
            >
              {icon}
            </button>
          ) : (
            <Link
              href={backHref ?? "/library"}
              aria-label="Back"
              className={backButton}
            >
              {icon}
            </Link>
          )}
        </div>

        <ol className="hidden items-center gap-2.5 text-sm sm:flex">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex items-center gap-2.5",
                i === step && "text-foreground",
                i < step && "text-neutral-400",
                i > step && "text-neutral-600"
              )}
            >
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-6",
                    i <= step ? "bg-neutral-500" : "bg-neutral-800"
                  )}
                />
              )}
              {label}
            </li>
          ))}
        </ol>

        <div className="col-start-3 flex items-center justify-end gap-2">
          {aside}
        </div>
      </div>

      <h1
        id={FLOW_TITLE_ID}
        className="mt-12 text-3xl font-medium tracking-tight text-balance text-foreground md:text-4xl"
      >
        {title}
      </h1>
    </header>
  );
}
