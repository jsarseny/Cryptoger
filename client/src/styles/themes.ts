export type ThemeString = "light" | "dark";

interface Themes {
    light: {
        [ key: string ]: string
    },
    dark: {
        [ key: string ]: string
    }
}

const themes: Themes = {
    light: {
        accent_rgb: "33, 149, 243",
        theme_color: "#FFF",
        theme_color_hover: "#F4F4F5",
        color_main: "#000",
        color_secondary: "#686c72",
        color_border_rgb: "204, 204, 204",
        color_border: "rgba(var(--color_border_rgb), .5)"
    },
    dark: {
        accent_rgb: "118, 106, 200",
        theme_color: "rgb(33, 33, 33)",
        theme_color_hover: "#2c2c2c",
        color_main: "#fff",
        color_secondary: "#686c72",
        color_border_rgb: "15, 15, 15"
    }
}

export default themes;