import type { ElementType } from "react";

import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";

import {
  Assessment as AssessmentIcon,
  Dashboard as DashboardIcon,
  FormatListBulleted as FormatListBulletedIcon,
  History as HistoryIcon,
  Hub as HubIcon,
  People as PeopleIcon,
  Person as PersonIcon,
  ShoppingCart as ShoppingCartIcon,
  Timeline as TimelineIcon,
} from "@mui/icons-material";

import { useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

const drawerWidth = 240;

type MenuItem = {
  text: string;
  icon: ElementType;
  path: string;
};

const standardMenus: MenuItem[] = [
  {
    text: "Dashboard",
    icon: DashboardIcon,
    path: "/dashboard",
  },
  {
    text: "Orders",
    icon: ShoppingCartIcon,
    path: "/orders",
  },
  {
    text: "Queue",
    icon: FormatListBulletedIcon,
    path: "/queue",
  },
  {
    text: "Pipeline",
    icon: TimelineIcon,
    path: "/pipeline",
  },
  {
    text: "Reports",
    icon: AssessmentIcon,
    path: "/reports",
  },
];

const adminMenus: MenuItem[] = [
  {
    text: "Users",
    icon: PeopleIcon,
    path: "/users",
  },
  {
    text: "Audit",
    icon: HistoryIcon,
    path: "/audit",
  },
];

const endingMenus: MenuItem[] = [
  {
    text: "Integrations",
    icon: HubIcon,
    path: "/integrations",
  },
  {
    text: "Profile",
    icon: PersonIcon,
    path: "/profile",
  },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const role = useAppSelector((state) => state.auth.role);

  const menus: MenuItem[] = [
    ...standardMenus,
    ...(role === "ADMIN" ? adminMenus : []),
    ...endingMenus,
  ];

  const isSelected = (path: string): boolean => {
    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,

        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
        },
      }}
    >
      <Toolbar />

      <List>
        {menus.map((menu) => {
          const IconComponent = menu.icon;
          const selected = isSelected(menu.path);

          return (
            <ListItemButton
              key={menu.path}
              selected={selected}
              onClick={() => navigate(menu.path)}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: selected ? "primary.main" : "inherit",
                }}
              >
                <IconComponent />
              </ListItemIcon>

              <ListItemText primary={menu.text} />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
}