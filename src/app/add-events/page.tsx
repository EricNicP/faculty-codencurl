"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { rtdb } from "@/lib/firebase";
import { ref, push, set } from "firebase/database";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Loader2, Users } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Student } from "@/lib/types";
import { useStudents } from "@/hooks/useStudents";
import { ACTIVITY_CATEGORIES } from "@/lib/constants";
import { ScrollArea } from "@/components/ui/scroll-area";

const eventSchema = z.object({
  type: z.string().min(1, "Category is required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  date: z.date({ required_error: "A date is required." }),
  description: z.string().min(10, "Description must be at least 10 characters"),
  keywords: z.string().min(1, "Keywords are required"),
  noOfAttendees: z.coerce.number().min(1, "Number of attendees is required"),
});

export default function AddEventsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { students } = useStudents();
  const [isLoading, setIsLoading] = useState(false);
  const [matchedStudents, setMatchedStudents] = useState<Student[]>([]);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      type: "",
      title: "",
      description: "",
      keywords: "",
      noOfAttendees: 0,
    },
  });

  const findAndSaveInterestedStudents = async (eventKeywords: string[], eventId: string) => {
    const matched: Student[] = [];
    const lowerCaseKeywords = eventKeywords.map(k => k.toLowerCase().trim());

    if (!students || students.length === 0) {
        setMatchedStudents([]);
        return;
    }

    students.forEach(student => {
      const lowerCaseInterests = (student.interests || []).map(i => i.toLowerCase().trim());
      const isMatch = lowerCaseKeywords.some(keyword => lowerCaseInterests.includes(keyword));

      if (isMatch) {
        matched.push(student);
      }
    });

    setMatchedStudents(matched);

    if (matched.length > 0) {
      const studentIds = matched.map(s => s.id);
      const eventInterestsRef = ref(rtdb, `event_interests/${eventId}`);
      await set(eventInterestsRef, studentIds);

      toast({
        title: "Students Matched",
        description: `${matched.length} interested students found and saved for this event.`,
      });
    } else {
        toast({
            title: "No Matches Found",
            description: "No students were found with interests matching this event's keywords.",
        });
    }
  };


  const onSubmit = async (values: z.infer<typeof eventSchema>) => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create an event.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const eventsRef = ref(rtdb, `events`);
      const newEventRef = push(eventsRef);
      const eventId = newEventRef.key;
      
      if (!eventId) {
        throw new Error("Failed to generate a unique event ID.");
      }
      
      const eventKeywords = values.keywords.split(',').map(k => k.trim());
      
      await set(newEventRef, {
        ...values,
        date: format(values.date, "yyyy-MM-dd"),
        keywords: eventKeywords,
        image: ""
      });

      toast({
        title: "Event Created",
        description: "The event has been successfully added.",
      });

      await findAndSaveInterestedStudents(eventKeywords, eventId);
      form.reset();
    } catch (error) {
      console.error("Error adding event: ", error);
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-1 flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Event</h1>
        <p className="text-muted-foreground">Create events and see which students are likely to be interested.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        <div className="lg:col-span-2">
            <Card className="w-full rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-green-100 dark:bg-green-950">
                <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                    <CardDescription>
                    Fill out the form below to create a new event.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Event Title</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g., Introduction to AI" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Type</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a type" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {ACTIVITY_CATEGORIES.map(category => (
                                        <SelectItem key={category} value={category}>{category}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        </div>
                        
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Date</FormLabel>
                                    <Popover>
                                    <PopoverTrigger asChild>
                                        <FormControl>
                                        <Button
                                            variant={"outline"}
                                            className={cn(
                                            "pl-3 text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                            )}
                                        >
                                            {field.value ? (
                                            format(field.value, "PPP")
                                            ) : (
                                            <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) =>
                                            date < new Date(new Date().setHours(0,0,0,0))
                                        }
                                        initialFocus
                                        />
                                    </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="noOfAttendees"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Number of Attendees</FormLabel>
                                    <FormControl>
                                    <Input type="number" placeholder="e.g., 50" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                        control={form.control}
                        name="keywords"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Keywords</FormLabel>
                            <FormControl>
                                <Input 
                                  placeholder="AI, ML, Data Science (comma-separated)" {...field} 
                                  onChange={(e) => {
                                    field.onChange(e);
                                    if(matchedStudents.length > 0) {
                                        setMatchedStudents([]);
                                    }
                                  }}
                                />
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
                                <Textarea
                                placeholder="Provide a detailed description of the event..."
                                className="min-h-[120px]"
                                {...field}
                                />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />

                        <Button type="submit" disabled={isLoading}>
                        {isLoading && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Create Event
                        </Button>
                    </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
            <Card className="h-full rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-green-100 dark:bg-green-950">
                <CardHeader>
                    <CardTitle>Matched Students</CardTitle>
                    <CardDescription>Students whose interests match the event keywords.</CardDescription>
                </CardHeader>
                <CardContent>
                    {matchedStudents.length > 0 ? (
                        <ScrollArea className="h-[450px]">
                            <ul className="space-y-4">
                                {matchedStudents.map(student => (
                                    <li key={student.id} className="flex items-center gap-3">
                                        <Image
                                            src={student.avatarUrl}
                                            width={40}
                                            height={40}
                                            alt={student.name}
                                            className="rounded-full"
                                            data-ai-hint="student avatar"
                                        />
                                        <div>
                                            <p className="font-semibold">{student.name}</p>
                                            <p className="text-sm text-muted-foreground">{student.email}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </ScrollArea>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                            <Users className="h-12 w-12 mb-4" />
                            <h3 className="font-semibold">No Matches Found Yet</h3>
                            <p className="text-sm">Interested students will appear here after you create an event.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
