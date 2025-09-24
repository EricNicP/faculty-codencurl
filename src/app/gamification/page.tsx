
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { rtdb } from "@/lib/firebase";
import { ref, push, onValue } from "firebase/database";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Award, Loader2, Star, Trophy } from "lucide-react";
import type { Badge as BadgeType } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import AwardBadgeDialog from "./components/award-badge-dialog";

const badgeSchema = z.object({
  name: z.string().min(3, "Badge name must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  icon: z.enum(["Star", "Award", "Trophy"]),
});

export const iconMap: Record<"Star" | "Award" | "Trophy", JSX.Element> = {
    Star: <Star className="h-8 w-8 text-yellow-500" />,
    Award: <Award className="h-8 w-8 text-blue-500" />,
    Trophy: <Trophy className="h-8 w-8 text-amber-500" />,
}

export default function GamificationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [badges, setBadges] = useState<BadgeType[]>([]);
  const [loadingBadges, setLoadingBadges] = useState(true);
  const [isAwardDialogOpen, setIsAwardDialogOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<BadgeType | null>(null);

  const form = useForm<z.infer<typeof badgeSchema>>({
    resolver: zodResolver(badgeSchema),
    defaultValues: {
      name: "",
      description: "",
      icon: "Star",
    },
  });

  useEffect(() => {
    if (!user) {
        setLoadingBadges(false);
        return;
    };

    const badgesRef = ref(rtdb, `badges/${user.uid}`);
    const unsubscribe = onValue(badgesRef, (snapshot) => {
        const badgesData: BadgeType[] = [];
        const data = snapshot.val();
        if (data) {
            for (const id in data) {
                badgesData.push({ id, ...data[id] } as BadgeType);
            }
        }
        setBadges(badgesData);
        setLoadingBadges(false);
    });

    return () => unsubscribe();
  }, [user]);

  const onSubmit = async (values: z.infer<typeof badgeSchema>) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a badge.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const badgesRef = ref(rtdb, `badges/${user.uid}`);
      await push(badgesRef, {
        ...values,
        adminId: user.uid,
      });

      toast({
        title: "Badge Created",
        description: "The new badge has been successfully created.",
      });
      form.reset();
    } catch (error) {
      console.error("Error adding badge: ", error);
      toast({
        title: "Error",
        description: "Failed to create badge. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAwardClick = (badge: BadgeType) => {
    setSelectedBadge(badge);
    setIsAwardDialogOpen(true);
  };


  return (
    <>
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gamification & Badges</h1>
                    <p className="text-muted-foreground">Motivate students by creating and assigning badges for their achievements.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <Card className="rounded-2xl border shadow-lg lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Create New Badge</CardTitle>
                        <CardDescription>Define a new badge to award to students.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Badge Name</FormLabel>
                                        <FormControl>
                                        <Input placeholder="e.g., Top Performer" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                        <Textarea placeholder="Awarded for outstanding performance..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="icon"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Icon</FormLabel>
                                            <div className="flex gap-4 pt-2">
                                            {Object.keys(iconMap).map((iconName) => (
                                                <button
                                                    type="button"
                                                    key={iconName}
                                                    onClick={() => field.onChange(iconName)}
                                                    className={`rounded-full p-3 transition-all ${field.value === iconName ? 'bg-primary/20 ring-2 ring-primary' : 'bg-muted'}`}
                                                >
                                                    {iconMap[iconName as keyof typeof iconMap]}
                                                </button>
                                            ))}
                                            </div>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />

                                <Button type="submit" disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Create Badge
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border shadow-lg lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Available Badges</CardTitle>
                        <CardDescription>Badges you can award to students.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingBadges ? (
                            <div className="space-y-4">
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        ) : badges.length > 0 ? (
                            <ul className="space-y-4">
                                {badges.map(badge => (
                                    <li key={badge.id} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                                        <div className="flex items-center gap-4">
                                            {iconMap[badge.icon as keyof typeof iconMap]}
                                            <div>
                                                <h3 className="font-semibold">{badge.name}</h3>
                                                <p className="text-sm text-muted-foreground">{badge.description}</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" onClick={() => handleAwardClick(badge)}>
                                            <Award className="mr-2 h-4 w-4" />
                                            Award
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-muted-foreground">No badges created yet.</p>
                                <p className="text-sm text-muted-foreground">Use the form to create your first badge.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
        <AwardBadgeDialog
            open={isAwardDialogOpen}
            onOpenChange={setIsAwardDialogOpen}
            badge={selectedBadge}
        />
    </>
  );
}
