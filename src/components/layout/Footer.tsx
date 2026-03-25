import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Youtube, GraduationCap } from "lucide-react";
import { footerSections, socialLinks, siteSettings } from "@/lib/mock-data";
import logo from "@/assets/logo.png";

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
};

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src={logo} alt="Logo" className="h-8 w-8" />
              <span className="font-display text-lg font-bold">{siteSettings.site_name}</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              A premier institution dedicated to academic excellence and holistic student development in Bangladesh.
            </p>
            <div className="flex gap-3">
              {socialLinks.filter(s => s.is_visible).map(social => {
                const Icon = socialIcons[social.platform];
                return Icon ? (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ) : null;
              })}
            </div>
          </div>

          {/* Footer Sections */}
          {footerSections.map(section => (
            <div key={section.id}>
              <h3 className="font-semibold text-sm uppercase tracking-wider mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map(link => (
                  <li key={link.id}>
                    {link.url.startsWith("/") ? (
                      <Link to={link.url} className="text-muted-foreground text-sm hover:text-primary transition-colors">
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.url} className="text-muted-foreground text-sm hover:text-primary transition-colors">
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} {siteSettings.site_name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
