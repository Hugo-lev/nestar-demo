import type { AppProps } from "next/app";
import { useState } from "react";
import { CssBaseline } from "@mui/material";
import { ThemeProvider, createTheme, type ThemeOptions } from "@mui/material/styles";
import { light } from "../scss/MaterialTheme";

export default function App({ Component, pageProps }: AppProps) {
  const [theme] = useState(() => createTheme(light as ThemeOptions));

  // Socket.io, Redux, Mui ...
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
