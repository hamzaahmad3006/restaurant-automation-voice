/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#03A9F4",
                secondary: "#0288D1",
                accent: "#00BCD4",
                "dark-bg": "#0f172a",
            }
        },
    },
    plugins: [],
}
