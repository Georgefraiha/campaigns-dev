import React, { useEffect, useState } from "react";
import { Box, styled, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Sidebar from "./Sidebar";
import Header from "./Header";

export const SIDEBAR_OPEN_WIDTH = 268;

const Main = styled("main", {
  shouldForwardProp: (prop) => prop !== "isMobile",
})(({ theme, isMobile }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  transition: theme.transitions.create(["padding"], {
    easing: theme.transitions.easing.easeInOut,
    duration: theme.transitions.duration.standard,
  }),
  [theme.breakpoints.down("md")]: {
    padding: theme.spacing(2),
  },
}));

const Layout = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState(!isMobile);

  useEffect(() => {
    setOpen(!isMobile);
  }, [isMobile]);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar open={open} setOpen={setOpen} isMobile={isMobile} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          width: "100%",
          minWidth: 0,
        }}
      >
        <Header open={open} setOpen={setOpen} isMobile={isMobile} />
        <Main isMobile={isMobile}>
          <Box sx={{ width: "100%", maxWidth: 1380, mx: "auto" }}>{children}</Box>
        </Main>
      </Box>
    </Box>
  );
};

export default Layout;
