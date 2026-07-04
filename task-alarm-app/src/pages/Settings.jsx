import { useEffect, useState } from "react";
import MainLayout from "../layout/MainLayout";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Separator } from "../components/ui/separator";

function Settings() {
  const defaultSettings = { companyName: "GROWSHARKS", email: "info@growsharks.com", phone: "", address: "", gst: "", currency: "INR (₹)", timezone: "Asia/Kolkata", logo: "" };
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => { const saved = localStorage.getItem("crm_settings"); if (saved) setSettings(JSON.parse(saved)); }, []);

  const handleChange = (e) => setSettings({ ...settings, [e.target.name]: e.target.value });

  const handleLogo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setSettings((prev) => ({ ...prev, logo: reader.result }));
    reader.readAsDataURL(file);
  };

  const saveSettings = () => { localStorage.setItem("crm_settings", JSON.stringify(settings)); alert("Settings saved successfully."); };
  const resetSettings = () => { if (!window.confirm("Reset all settings?")) return; localStorage.removeItem("crm_settings"); setSettings(defaultSettings); };

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">CRM Settings</h1>
          <p className="text-muted-foreground mt-1 text-sm">Configure your company profile and CRM preferences.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <div className="grid md:grid-cols-2 gap-5">
            <div><Label className="mb-2">Company Name</Label><Input type="text" name="companyName" value={settings.companyName} onChange={handleChange} /></div>
            <div><Label className="mb-2">Company Email</Label><Input type="email" name="email" value={settings.email} onChange={handleChange} /></div>
            <div><Label className="mb-2">Company Phone</Label><Input type="text" name="phone" value={settings.phone} onChange={handleChange} /></div>
            <div><Label className="mb-2">GST Number</Label><Input type="text" name="gst" value={settings.gst} onChange={handleChange} /></div>
            <div className="md:col-span-2"><Label className="mb-2">Company Address</Label><Textarea rows={3} name="address" value={settings.address} onChange={handleChange} /></div>
            <div><Label className="mb-2">Currency</Label><select name="currency" value={settings.currency} onChange={handleChange} className="w-full border border-border bg-background dark:text-white rounded-xl p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"><option>INR (₹)</option><option>USD ($)</option><option>EUR (€)</option><option>AED (د.إ)</option></select></div>
            <div><Label className="mb-2">Time Zone</Label><select name="timezone" value={settings.timezone} onChange={handleChange} className="w-full border border-border bg-background dark:text-white rounded-xl p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm"><option>Asia/Kolkata</option><option>Asia/Dubai</option><option>Europe/London</option><option>America/New_York</option></select></div>
            <div className="md:col-span-2">
              <Label className="mb-2">Company Logo</Label>
              <Input type="file" accept="image/*" onChange={handleLogo} className="mb-4" />
              {settings.logo && <img src={settings.logo} alt="Logo" className="h-20 w-20 rounded-xl object-cover border shadow-sm" />}
            </div>
          </div>
          <Separator className="my-6" />
          <div className="flex justify-end gap-4">
            <Button variant="destructive" onClick={resetSettings}>Reset</Button>
            <Button onClick={saveSettings}>Save Settings</Button>
          </div>
        </Card>
      </div>
    </MainLayout>
  );
}

export default Settings;
