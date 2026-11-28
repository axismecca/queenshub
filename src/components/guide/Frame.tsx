import Link from "next/link";
import type { ReactNode } from "react";

/** Framed card with an optional figure tab. With `href` the whole frame is the link. */
export default function Frame({
  fig,
  tab,
  href,
  paper = false,
  className = "",
  bodyClassName = "",
  children,
}: {
  fig?: ReactNode;
  tab?: ReactNode;
  href?: string;
  paper?: boolean;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  const inner = (
    <>
      {(fig || tab) && (
        <div className="frame-tab">
          {fig ? <span className="frame-fig">{fig}</span> : <span />}
          {tab && <span className="text-right">{tab}</span>}
        </div>
      )}
      <div className={`frame-body ${bodyClassName}`}>{children}</div>
    </>
  );

  const cls = `frame ${paper ? "frame--paper" : ""} ${className}`;

  return href ? (
    <Link href={href} className={`${cls} block`}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
