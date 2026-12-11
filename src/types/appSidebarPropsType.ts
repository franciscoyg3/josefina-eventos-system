import type { ReactNode } from "react";

export type LinksType = {
  title: string;
  href: string;
  icon: ReactNode;
  exact?: boolean;
};

export type AppSidebarPropsType = {
  userData: { name: string, email: string };
  links: LinksType[];
  action?: ReactNode;
};
