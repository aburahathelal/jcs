import type { Config } from "tailwindcss";
const config: Config = { content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { forest: "#145b39", mint: "#e8f4eb" }, fontFamily: { bengali: ["Hind Siliguri", "sans-serif"] } } }, plugins: [] };
export default config;
