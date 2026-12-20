import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { mara: { red: "#e3262b", ink: "#101114", muted: "#777b83" } },
    boxShadow: { soft: "0 20px 70px rgba(15,17,20,.08)" }
  }},
  plugins: []
};
export default config;
