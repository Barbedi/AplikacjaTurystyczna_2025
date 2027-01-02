import {
  ChevronsUpDown,
  CircleUserRound,
  Globe,
  LogOut,
  MountainSnow,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useGroups, usePendingTrails } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";
import useLogout from "@/hooks/useLogout";
import { navigation } from "./navigation";
import UserAvatar from "./UserAvatar";

const AppSidebar = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const logout = useLogout();
  const isAdmin = user?.role === "admin";
  const { data: pending = [] } = usePendingTrails(isAdmin);
  const { data: groups = [] } = useGroups();
  const badges: Record<string, number> = {
    moderation: pending.length,
    groups: groups.reduce((sum, { unread }) => sum + unread, 0),
  };
  const closeMobile = () => setOpenMobile(false);

  const isActive = (path: string) =>
    path
      ? pathname.startsWith(`/dashboard/${path}`)
      : /^\/dashboard\/?$/.test(pathname);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          to="/"
          className="flex h-12 items-center gap-2 overflow-hidden rounded-md px-1.5 text-white"
        >
          <MountainSnow className="size-5 shrink-0 text-sidebar-primary" />
          <span className="font-lora text-xl font-semibold group-data-[collapsible=icon]:hidden">
            HikeUp
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navigation.map(({ label, items }) => (
          <SidebarGroup key={label ?? "main"} className="py-1">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {items
                  .filter(({ adminOnly }) => !adminOnly || isAdmin)
                  .map(({ path, label: name, icon: Icon }) => (
                    <SidebarMenuItem key={path}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive(path)}
                        tooltip={name}
                      >
                        <Link
                          to={`/dashboard/${path}`}
                          onClick={closeMobile}
                          aria-current={isActive(path) ? "page" : undefined}
                        >
                          <Icon />
                          <span>{name}</span>
                        </Link>
                      </SidebarMenuButton>
                      {badges[path] > 0 && (
                        <SidebarMenuBadge>{badges[path]}</SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" aria-label="Menu konta">
                  <UserAvatar
                    name={user?.name}
                    image={user?.profile_image}
                    className="size-8"
                  />
                  <span className="grid min-w-0 flex-1 text-left leading-tight">
                    <span className="truncate font-medium">{user?.name}</span>
                    <span className="truncate text-xs opacity-80">
                      {user?.email}
                    </span>
                  </span>
                  <ChevronsUpDown className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side={isMobile ? "top" : "right"}
                align="end"
                className="min-w-52"
              >
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/my-profile" onClick={closeMobile}>
                    <CircleUserRound /> Mój profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/">
                    <Globe /> Strona główna
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={logout}>
                  <LogOut /> Wyloguj
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
