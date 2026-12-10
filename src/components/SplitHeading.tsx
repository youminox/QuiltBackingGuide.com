import React from "react";

interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3";
  className?: string;
  children: React.ReactNode;
}

export default function SplitHeading({
  as = "h2",
  className = "",
  children,
}: SplitHeadingProps) {
  const Tag = as;
  return (
    <Tag className={`tracking-tight text-[#182232] ${className}`}>
      {children}
    </Tag>
  );
}
