import type { NextConfig } from "next";
export default {
  // The sample file is read when someone clicks "Use the sample file".
  outputFileTracingIncludes: { "/api/sample": ["./data/messy-properties.csv"] },
} satisfies NextConfig;
