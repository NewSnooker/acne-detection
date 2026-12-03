import { themeQuartz, colorSchemeDark } from "ag-grid-community";

// ตาราง AG Grid ใช้สีจากตัวแปรของเว็บ (globals.css) ทั้งโหมดสว่างและมืด
const params = {
  backgroundColor: "hsl(var(--card))",
  foregroundColor: "hsl(var(--foreground))",
  borderColor: "hsl(var(--border))",
  headerBackgroundColor: "hsl(var(--muted))",
  headerTextColor: "hsl(var(--muted-foreground))",
  headerFontWeight: 600,
  rowHoverColor: "hsl(var(--muted))",
  selectedRowBackgroundColor: "hsl(var(--accent))",
  checkboxCheckedBackgroundColor: "hsl(var(--primary))",
  checkboxBorderRadius: "4px",
  wrapperBorder: false,
  wrapperBorderRadius: "0px",
  fontFamily: "inherit",
  fontSize: 14,
};

export const agGridLightTheme = themeQuartz.withParams(params);

export const agGridDarkTheme = themeQuartz
  .withPart(colorSchemeDark)
  .withParams(params);
