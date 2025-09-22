import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      <Card className="max-w-2xl rounded-2xl border shadow-lg transition-shadow hover:shadow-lg hover:ring-2 hover:ring-primary">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Manage your account settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" defaultValue="Dr. Evelyn Reed" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" defaultValue="e.reed@university.edu" />
          </div>
          <Button>Save Changes</Button>
        </CardContent>
      </Card>
       <Card className="max-w-2xl rounded-2xl border shadow-lg transition-shadow hover:shadow-lg hover:ring-2 hover:ring-primary">
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="flex items-center space-x-2">
            <input type="checkbox" id="email-notifications" defaultChecked />
            <Label htmlFor="email-notifications">Email Notifications</Label>
          </div>
           <div className="flex items-center space-x-2">
            <input type="checkbox" id="push-notifications" defaultChecked />
            <Label htmlFor="push-notifications">Push Notifications</Label>
          </div>
          <Button>Save Preferences</Button>
        </CardContent>
      </Card>
    </div>
  );
}
