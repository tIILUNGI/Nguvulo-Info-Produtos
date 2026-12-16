import Image from "next/image";
import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      className={`brand${light ? " brandLight" : ""}`}
      href="/#inicio"
      aria-label="NGuvulo, página inicial"
    >
      <Image
        className="brandMark"
        src="/nguvulo-mark.png"
        alt=""
        width={46}
        height={35}
        loading="eager"
      />
      <span className="brandName">
        NGuvulo<span className="brandDot">.</span>
      </span>
    </Link>
  );
}
