import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import HCaptcha from "@hcaptcha/react-hcaptcha";

const HCAPTCHA_SITEKEY = "95a2f2a2-1fc4-4e28-9af6-9bb21784bb38";

export default function ContactPage() {
  const { toast } = useToast();
  const { language, t } = useLanguage();
  const bn = language === "bn";
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const { data: settings } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const s = settings as any;
  const heading = t(s?.contact_heading || "Contact Us", s?.contact_heading_bn);
  const subtitle = t(s?.contact_subtitle || "Have questions? We'd love to hear from you.", s?.contact_subtitle_bn);
  const email = s?.contact_email || "info@radiantacademy.com";
  const phone = s?.contact_phone || "+880 1234 567890";
  const address = t(s?.contact_address || "123 Education Street, Dhaka, Bangladesh", s?.contact_address_bn);
  const mapEmbed = s?.contact_map_embed || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast({ title: bn ? "ক্যাপচা সম্পূর্ণ করুন" : "Please complete the captcha", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { data, error: fnError } = await supabase.functions.invoke("verify-captcha", {
      body: { token: captchaToken },
    });
    if (fnError || !data?.success) {
      setLoading(false);
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
      toast({ title: bn ? "ক্যাপচা যাচাই ব্যর্থ" : "Captcha verification failed", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("enquiries").insert({
      name: form.name,
      email: form.email,
      message: `[${form.subject}] ${form.message}`,
    });
    captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setLoading(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: bn ? "বার্তা পাঠানো হয়েছে!" : "Message sent!", description: bn ? "আমরা শীঘ্রই যোগাযোগ করব।" : "We'll get back to you soon." });
      setForm({ name: "", email: "", subject: "", message: "" });
    }
  };

  const contactItems = [
    { icon: Mail, label: bn ? "ইমেইল" : "Email", value: email },
    { icon: Phone, label: bn ? "ফোন" : "Phone", value: phone },
    { icon: MapPin, label: bn ? "ঠিকানা" : "Address", value: address },
  ];

  return (
    <div className="section-padding">
      <div className="container mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className={`font-display text-4xl md:text-5xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>{heading}</h1>
          <p className={`text-muted-foreground max-w-lg mx-auto ${bn ? "font-bangla" : ""}`}>{subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="space-y-4">
            {contactItems.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                <Card>
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className={`text-sm text-muted-foreground ${bn ? "font-bangla" : ""}`}>{item.label}</p>
                      <p className={`font-medium text-sm ${bn ? "font-bangla" : ""}`}>{item.value}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}

            {mapEmbed && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <Card>
                  <CardContent className="p-2">
                    <iframe src={mapEmbed} className="w-full h-48 rounded-lg" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Map" />
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input placeholder={bn ? "আপনার নাম" : "Your Name"} required value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={bn ? "font-bangla" : ""} />
                    <Input type="email" placeholder={bn ? "আপনার ইমেইল" : "Your Email"} required value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                  </div>
                  <Input placeholder={bn ? "বিষয়" : "Subject"} required value={form.subject}
                    onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} className={bn ? "font-bangla" : ""} />
                  <Textarea placeholder={bn ? "আপনার বার্তা" : "Your Message"} rows={5} required value={form.message}
                    onChange={e => setForm(p => ({ ...p, message: e.target.value }))} className={bn ? "font-bangla" : ""} />
                  <div className="flex justify-center">
                    <HCaptcha sitekey={HCAPTCHA_SITEKEY} onVerify={setCaptchaToken} onExpire={() => setCaptchaToken(null)} ref={captchaRef} />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    {bn ? "বার্তা পাঠান" : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
