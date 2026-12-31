import { Fragment } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { pathLabels } from "./navigation";

/** Np. Panel › Moje trasy › Szczegóły. */
const PanelBreadcrumb = () => {
  const parts = useLocation().pathname.split("/").filter(Boolean);
  const crumbs = parts
    .map((part, index) => ({
      path: `/${parts.slice(0, index + 1).join("/")}`,
      label:
        /^\d+$/.test(part) && parts[index - 1] !== "edit-route"
          ? "Szczegóły"
          : pathLabels[part],
    }))
    .filter(({ label }) => label);

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map(({ path, label }, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <Fragment key={path}>
              <BreadcrumbItem className={isLast ? "min-w-0" : "max-sm:hidden"}>
                {isLast ? (
                  <BreadcrumbPage className="truncate">{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link to={path}>{label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator className="max-sm:hidden" />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default PanelBreadcrumb;
