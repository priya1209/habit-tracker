import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                pastel: {
                    base: '#FFF9F5',    // Creamy paper background
                    border: '#E8E4E1',  // Soft taupe border
                    pink: '#FFD1DC',    // Bubblegum pastel
                    blue: '#B3E5FC',    // Sky pastel
                    purple: '#D1C4E9',  // Lavender pastel
                    peach: '#FFE0B2',   // Apricot pastel
                    accent: '#FF8AAB',  // Deeper pink for checks
                    text: '#5D5753',    // Soft charcoal
                },
            },
        },
    },
    plugins: [],
};
export default config;