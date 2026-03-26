import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface BilingualInputProps {
  label: string;
  value: string;
  valueBn: string;
  onChange: (val: string) => void;
  onChangeBn: (val: string) => void;
  required?: boolean;
  placeholder?: string;
  placeholderBn?: string;
  type?: "input" | "textarea";
  rows?: number;
}

export function BilingualInput({
  label,
  value,
  valueBn,
  onChange,
  onChangeBn,
  required,
  placeholder,
  placeholderBn,
  type = "input",
  rows = 3,
}: BilingualInputProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          {type === "textarea" ? (
            <Textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              required={required}
              placeholder={placeholder || `${label} (English)`}
              rows={rows}
            />
          ) : (
            <Input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              required={required}
              placeholder={placeholder || `${label} (English)`}
            />
          )}
          <p className="text-[10px] text-muted-foreground mt-0.5">English</p>
        </div>
        <div>
          {type === "textarea" ? (
            <Textarea
              value={valueBn}
              onChange={(e) => onChangeBn(e.target.value)}
              placeholder={placeholderBn || `${label} (বাংলা)`}
              rows={rows}
              className="font-bangla"
            />
          ) : (
            <Input
              value={valueBn}
              onChange={(e) => onChangeBn(e.target.value)}
              placeholder={placeholderBn || `${label} (বাংলা)`}
              className="font-bangla"
            />
          )}
          <p className="text-[10px] text-muted-foreground mt-0.5 font-bangla">বাংলা</p>
        </div>
      </div>
    </div>
  );
}
