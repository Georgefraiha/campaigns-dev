const getDesignTokens = (mode) => {
  const isDark = mode === "dark";

  return {
    palette: {
      mode,
      primary: {
        main: isDark ? "#5cc8ff" : "#0f6cbd",
        light: isDark ? "#94ddff" : "#4b91cd",
        dark: isDark ? "#2e94cf" : "#0a4b84",
      },
      secondary: {
        main: isDark ? "#f6b13d" : "#b76a00",
        light: isDark ? "#ffcd72" : "#db8a1a",
        dark: isDark ? "#ca890f" : "#834d00",
      },
      background: {
        default: isDark ? "#0b141f" : "#eef4fb",
        paper: isDark ? "#12202f" : "#ffffff",
      },
      text: {
        primary: isDark ? "#e7eef7" : "#132133",
        secondary: isDark ? "#9fb2c7" : "#52657d",
      },
      divider: isDark ? "rgba(181, 210, 238, 0.16)" : "rgba(18, 39, 63, 0.12)",
      success: {
        main: isDark ? "#3bcf8e" : "#128a53",
      },
      warning: {
        main: isDark ? "#f4bd55" : "#b06d00",
      },
      error: {
        main: isDark ? "#ff7a8d" : "#c93d4e",
      },
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: '"Manrope", "Segoe UI", sans-serif',
      h4: {
        fontFamily: '"Sora", "Manrope", sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h5: {
        fontFamily: '"Sora", "Manrope", sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h6: {
        fontWeight: 700,
      },
      button: {
        fontWeight: 700,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundImage: isDark
              ? "radial-gradient(circle at 10% 10%, rgba(92, 200, 255, 0.16), transparent 40%), radial-gradient(circle at 90% 5%, rgba(246, 177, 61, 0.12), transparent 35%), linear-gradient(180deg, #0b141f 0%, #0f1a27 100%)"
              : "radial-gradient(circle at 5% 0%, rgba(15, 108, 189, 0.14), transparent 36%), radial-gradient(circle at 95% 10%, rgba(183, 106, 0, 0.1), transparent 34%), linear-gradient(180deg, #eef4fb 0%, #e8f0f8 100%)",
            minHeight: "100vh",
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "rgba(9, 18, 29, 0.78)" : "rgba(255, 255, 255, 0.82)",
            backdropFilter: "blur(12px)",
            borderBottom: `1px solid ${isDark ? "rgba(173, 206, 238, 0.14)" : "rgba(16, 42, 67, 0.08)"}`,
            boxShadow: "none",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? "rgba(13, 24, 37, 0.92)" : "rgba(245, 250, 255, 0.92)",
            backdropFilter: "blur(14px)",
            borderRight: `1px solid ${isDark ? "rgba(165, 201, 232, 0.16)" : "rgba(20, 45, 70, 0.1)"}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${isDark ? "rgba(167, 201, 232, 0.12)" : "rgba(15, 51, 81, 0.09)"}`,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "#132436" : "#ffffff",
            border: `1px solid ${isDark ? "rgba(167, 201, 232, 0.14)" : "rgba(15, 51, 81, 0.08)"}`,
            boxShadow: isDark ? "0 16px 30px rgba(4, 9, 15, 0.38)" : "0 12px 24px rgba(14, 37, 60, 0.08)",
            transition: "transform 180ms ease, box-shadow 180ms ease",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: isDark ? "0 20px 36px rgba(2, 8, 14, 0.48)" : "0 16px 30px rgba(14, 37, 60, 0.14)",
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: "none",
            borderRadius: 10,
            paddingInline: 16,
          },
          containedPrimary: {
            backgroundImage: isDark
              ? "linear-gradient(130deg, #2f93cf, #58c4fc)"
              : "linear-gradient(130deg, #095fa6, #0f78cc)",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "rgba(110, 160, 202, 0.14)" : "rgba(20, 78, 124, 0.06)",
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: "small",
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: isDark ? "rgba(11, 22, 35, 0.6)" : "#f9fcff",
          },
        },
      },
    },
  };
};

export default getDesignTokens;
