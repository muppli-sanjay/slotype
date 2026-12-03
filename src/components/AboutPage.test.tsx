import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { appInfo, contact, features, nameMeaning, techStack } from "../content/about";
import { AboutPage } from "./AboutPage";

describe("AboutPage", () => {
  it("shows the app name and tagline", () => {
    render(<AboutPage onBack={() => undefined} />);
    expect(screen.getByRole("heading", { name: `About ${appInfo.name}` })).toBeInTheDocument();
    expect(screen.getByText(appInfo.tagline)).toBeInTheDocument();
  });

  it("shows the name meaning, tech stack and features", () => {
    render(<AboutPage onBack={() => undefined} />);
    for (const item of nameMeaning) {
      expect(screen.getByRole("heading", { name: item.part })).toBeInTheDocument();
    }
    for (const item of [...techStack, ...features]) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it("links to the email address", () => {
    render(<AboutPage onBack={() => undefined} />);
    const link = screen.getByRole("link", { name: contact.email });
    expect(link).toHaveAttribute("href", `mailto:${contact.email}`);
  });

  it("opens external links safely in a new tab", () => {
    render(<AboutPage onBack={() => undefined} />);
    const external = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("target") === "_blank");
    expect(external.length).toBeGreaterThan(0);
    for (const link of external) {
      expect(link.getAttribute("rel")).toContain("noopener");
    }
  });

  it("goes back to the menu", async () => {
    const onBack = vi.fn();
    render(<AboutPage onBack={onBack} />);
    await userEvent.click(screen.getByRole("button", { name: "← Menu" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});