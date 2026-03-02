import { useContext } from "react";
import { AppBar, Toolbar, Typography, IconButton, Box, Badge, InputBase, Avatar } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useLocation } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import { ColorModeContext } from "../context/ColorModeContext";

const titleByPath = {
  "/": "Dashboard",
  "/campaigns": "Campaigns",
  "/create-campaign": "Create Campaign",
  "/customers": "Customers",
  "/competitors": "Competitor Intel",
  "/calendar": "Content Calendar",
  "/influencers": "Influencers",
  "/approvals": "Approvals",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

const getHeaderTitle = (pathname) => {
  if (pathname.startsWith("/campaigns/")) {
    return "Campaign Details";
  }
  if (pathname.startsWith("/customers/")) {
    return "Customer Details";
  }
  return titleByPath[pathname] || "Campains";
};

const Header = ({ open, setOpen, isMobile }) => {
  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const location = useLocation();
  const title = getHeaderTitle(location.pathname);

  return (
    <AppBar position="sticky" color="transparent" elevation={0}>
      <Toolbar sx={{ gap: 1.5 }}>
        {(!open || isMobile) && (
          <IconButton size="large" edge="start" color="inherit" onClick={() => setOpen(true)}>
            <MenuIcon />
          </IconButton>
        )}

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            component="div"
            sx={{ fontFamily: '"Sora", "Manrope", sans-serif', whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ letterSpacing: "0.08em", textTransform: "uppercase" }}>
            AI Marketing Command Center
          </Typography>
        </Box>

        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            alignItems: "center",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 99,
            px: 1.5,
            py: 0.5,
            minWidth: 220,
            backgroundColor: theme.palette.mode === "dark" ? "rgba(12, 24, 37, 0.7)" : "rgba(255, 255, 255, 0.84)",
          }}
        >
          <SearchIcon sx={{ color: "text.secondary", fontSize: 19 }} />
          <InputBase placeholder="Search campaigns..." sx={{ ml: 1, flex: 1, fontSize: "0.9rem" }} />
        </Box>

        <IconButton size="large" color="inherit" onClick={colorMode.toggleColorMode}>
          {theme.palette.mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
        </IconButton>

        <IconButton size="large" color="inherit">
          <Badge badgeContent={4} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        <Avatar sx={{ width: 34, height: 34, bgcolor: "secondary.main", fontWeight: 700 }}>AD</Avatar>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
