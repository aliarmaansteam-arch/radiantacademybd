import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Languages } from "lucide-react";

export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleLanguage}
      title={language === "en" ? "Switch to বাংলা" : "Switch to English"}
      className="relative"
    >
      <Languages className="h-[1.2rem] w-[1.2rem]" />
      <span className="absolute -bottom-0.5 -right-0.5 text-[9px] font-bold font-bangla leading-none bg-primary text-primary-foreground rounded-full w-4 h-4 flex items-center justify-center">
        {language === "en" ? "EN" : "বা"}
      </span>
    </Button>
  );
}
